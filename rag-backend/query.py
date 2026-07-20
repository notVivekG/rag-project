import os
import chromadb

from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

from google import genai
from google.genai import types

MODEL_NAME = "all-MiniLM-L6-v2"
COLLECTION_NAME = "my_resume_vectors"
DB_PATH = "./resume_db"
GEMINI_MODEL = "gemini-3.1-flash-lite"

# Load environment variables
load_dotenv()

# Load embedding model
print("Loading embedding model...")
model = SentenceTransformer(MODEL_NAME)

# Gemini client
ai_client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

# Connect to ChromaDB
client = chromadb.PersistentClient(path=DB_PATH)

collection = client.get_collection(COLLECTION_NAME)

print(f"Loaded {collection.count()} chunks.\n")

system_instruction = (
    "You are an AI Resume Assistant.\n"
    "Answer ONLY using the provided context.\n"
    "Do not add, assume, or infer information that is not present in the context.\n"
    "Format the answer in Markdown using headings, bullet points, or tables whenever appropriate.\n"
    "If the answer cannot be found in the context, reply exactly:\n"
    "'I am sorry, but that information is not available in the provided document.'"
)

def prompt_builder(retrieved_context, question):
    prompt = f"""
Context:
-------------------------
{retrieved_context}
-------------------------

User Question:
{question}

Answer:
"""

    return prompt

def ask_question(question):
    
    query_vector = model.encode(question).tolist()

    result = collection.query(
        query_embeddings=[query_vector],
        n_results=5,
        include=["documents", "distances", "metadatas"]
    )

    if not result["documents"][0]:
        print("No relevant information found")
        return 
    
    sources = [
        {
            "document": result["metadatas"][0][i]["document"],
            "chunk_id": result["ids"][0][i],
            "chunk_index": result["metadatas"][0][i]["chunk_index"],
            "score": result["distances"][0][i],
            "text": result["documents"][0][i],
        }
        for i in range(len(result["documents"][0]))
    ]

    retrieved_context = "\n\n".join(result["documents"][0])

    dynamic_prompt = prompt_builder(retrieved_context, question)

    response = ai_client.models.generate_content(
        model="gemini-3.1-flash-lite",
        contents=dynamic_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2
        )
    )

    return {
        "answer": response.text,
        "sources": sources
    }