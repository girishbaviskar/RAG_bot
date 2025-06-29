import os
import tempfile
import uuid
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from dotenv import load_dotenv

from langchain.chains import RetrievalQA
from langchain.chat_models import ChatOpenAI
from langchain_community.document_loaders import PyMuPDFLoader, Docx2txtLoader, TextLoader
from langchain.schema import Document

from utils.embedder import get_embedder
from utils.text_splitter import split_documents
from langchain.vectorstores import FAISS


load_dotenv()


app = FastAPI(title="RAG Bot API", version="0.1.0")

# CORS for local dev (Vite/Next)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# In-memory state for MVP
embedding_model = get_embedder()
vectorstore: Optional[FAISS] = None
documents_registry: List[Dict[str, Any]] = []


class ChatParams(BaseModel):
    topK: int = 5
    temperature: float = 0.7
    max_tokens: int = 1024


class ChatRequest(BaseModel):
    sessionId: Optional[str] = None
    message: str
    params: Optional[ChatParams] = None


@app.get("/api/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "vectorstore": "ready" if vectorstore is not None else "empty",
        "documents": len(documents_registry),
    }


def _load_documents_from_temp_file(tmp_path: str, suffix: str) -> List[Document]:
    if suffix == ".pdf":
        loader = PyMuPDFLoader(tmp_path)
    elif suffix == ".docx":
        loader = Docx2txtLoader(tmp_path)
    elif suffix == ".txt":
        loader = TextLoader(tmp_path)
    else:
        raise ValueError("Unsupported file format")
    return loader.load()


@app.post("/api/upload")
async def upload_documents(files: List[UploadFile] = File(...)) -> Dict[str, Any]:
    global vectorstore

    if not files:
        raise HTTPException(status_code=400, detail="No files received")

    all_chunks: List[Document] = []
    new_docs: List[Dict[str, Any]] = []

    for upload in files:
        suffix = os.path.splitext(upload.filename)[1].lower()
        if suffix not in {".pdf", ".docx", ".txt"}:
            raise HTTPException(status_code=415, detail=f"Unsupported file type: {suffix}")

        content = await upload.read()
        if not content:
            continue

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
            tmp_file.write(content)
            tmp_path = tmp_file.name

        try:
            docs = _load_documents_from_temp_file(tmp_path, suffix)
            chunks = split_documents(docs)
            all_chunks.extend(chunks)

            doc_id = str(uuid.uuid4())
            new_docs.append({
                "id": doc_id,
                "name": upload.filename,
                "numChunks": len(chunks),
                "size": len(content),
                "status": "indexed",
            })
        finally:
            try:
                os.remove(tmp_path)
            except Exception:
                pass

    if not all_chunks:
        raise HTTPException(status_code=400, detail="No valid content found in uploaded files")

    if vectorstore is None:
        vectorstore = FAISS.from_documents(all_chunks, embedding_model)
    else:
        vectorstore.add_documents(all_chunks)

    documents_registry.extend(new_docs)

    total_vectors = 0
    try:
        total_vectors = int(vectorstore.index.ntotal)  # type: ignore[attr-defined]
    except Exception:
        pass

    return {
        "added": len(new_docs),
        "docs": new_docs,
        "chunksAdded": len(all_chunks),
        "totalVectors": total_vectors,
        "totalDocs": len(documents_registry),
    }


@app.get("/api/documents")
def list_documents() -> Dict[str, Any]:
    return {"documents": documents_registry}


@app.post("/api/chat")
def chat(request: ChatRequest) -> Dict[str, Any]:
    if vectorstore is None:
        raise HTTPException(status_code=400, detail="No documents indexed yet. Please upload files first.")

    params = request.params or ChatParams()

    llm = ChatOpenAI(
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        openai_api_base="https://api.together.xyz/v1",
        model="mistralai/Mixtral-8x7B-Instruct-v0.3",
        temperature=params.temperature,
        max_tokens=params.max_tokens,
    )

    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=vectorstore.as_retriever(search_kwargs={"k": params.topK}),
        return_source_documents=True,
    )

    # LangChain RetrievalQA expects {"query": ...} input shape
    result = qa_chain.invoke({"query": request.message})

    answer: str
    sources_payload: List[Dict[str, Any]] = []

    if isinstance(result, str):
        answer = result
    elif isinstance(result, dict):
        answer = str(result.get("result") or result.get("answer") or "")
        source_docs = result.get("source_documents") or []
        for doc in source_docs:
            try:
                sources_payload.append({
                    "pageContent": getattr(doc, "page_content", ""),
                    "metadata": getattr(doc, "metadata", {}) or {},
                })
            except Exception:
                continue
    else:
        answer = str(result)

    return {
        "answer": answer,
        "sources": sources_payload,
    }


# If you want to run directly: `uvicorn server:app --reload`



