from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
import chromadb

from config import (
    DB_PATH,
    COLLECTION_NAME,
    MODEL_NAME,
    PDF_PATH,
    CHUNK_OVERLAP,
    CHUNK_SIZE,
)

def create_chunks(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end].strip())
        start = end - overlap

    return chunks


print("Reading Resume...")

reader = PdfReader(PDF_PATH)

full_doc_text = "\n".join(
    page.extract_text() or ""
    for page in reader.pages
)

print(f"{len(full_doc_text)} characters extracted.")

pdf_chunks = create_chunks(full_doc_text)

print(f"{len(pdf_chunks)} chunks created.")

print("Loading embedding model...")

model = SentenceTransformer(MODEL_NAME)

embeddings = model.encode(pdf_chunks)
vector_list = [embedding.tolist() for embedding in embeddings]

print("Connecting to ChromaDB...")

client = chromadb.PersistentClient(path=DB_PATH)

try:
    client.delete_collection(COLLECTION_NAME)
except Exception as e:
    print(e)

collection = client.create_collection(COLLECTION_NAME)

chunk_ids = [
    f"chunk_{i}"
    for i in range(len(pdf_chunks))
]

metadatas = [
    {
        "document": PDF_PATH,
        "chunk_index": i,
    }
    for i in range(len(pdf_chunks))
]

collection.add(
    ids=chunk_ids,
    embeddings=vector_list,
    documents=pdf_chunks,
    metadatas=metadatas,
)

print(f"\nSuccessfully indexed {collection.count()} chunks.")