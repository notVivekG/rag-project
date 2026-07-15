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

while True:

    user_question = input("\nAsk a question (type 'exit' to quit): ")

    if user_question.lower() == "exit":
        print("\nGoodbye!")
        break

    query_vector = model.encode(user_question).tolist()

    results = collection.query(
        query_embeddings=[query_vector],
        n_results=5
    )

    if not results["documents"][0]:
        print("No relevant information found.")
        continue

    retrieved_context = "\n\n".join(results["documents"][0])

    prompt = f"""
Context:
-------------------------
{retrieved_context}
-------------------------

User Question:
{user_question}

Answer:
"""

    response = ai_client.models.generate_content(
        model="gemini-3.1-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2
        )
    )

    print("\n" + "=" * 60)
    print(response.text)
    print("=" * 60)