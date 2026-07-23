from sentence_transformers import SentenceTransformer
import chromadb
from logger import logger

import time

from google import genai
from google.genai import types

from config import (
    MODEL_NAME,
    DB_PATH,
    COLLECTION_NAME,
    GEMINI_MODEL,
    GEMINI_API_KEY,
)

from exceptions.custom_exceptions import (
    RetrievalError,
    LLMError,
)

# Load embedding model
print("Loading embedding model...")
model = SentenceTransformer(
    MODEL_NAME, 
    local_files_only=True
)

# Gemini client
ai_client = genai.Client(
    api_key=GEMINI_API_KEY
)

# Connect to ChromaDB
client = chromadb.PersistentClient(path=DB_PATH)

logger.info("Connected to ChromaDB.")

collection = client.get_collection(COLLECTION_NAME)

logger.info(
    "Loaded %s chunks.",
    collection.count(),
)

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

    logger.info(
        "Question received: %s",
        question,
    )

    request_start = time.perf_counter()

    embedding_start = time.perf_counter()
    
    query_vector = model.encode(question).tolist()

    embedding_time = (
        time.perf_counter() - embedding_start
    ) * 1000

    logger.info(
        "Embedding: %.2f ms",
        embedding_time,
    )

    retrieval_start = time.perf_counter()

    try:
        result = collection.query(
            query_embeddings=[query_vector],
            n_results=5,
            include=["documents", "distances", "metadatas"]
        )

    except Exception as e:
        logger.exception(
            "Vector search failed."
        )

        raise RetrievalError(
            "Unable to retrieve relevant documents."
        ) from e

    

    if not result["documents"][0]:
        print("No relevant information found")
        return 
    
    retrieval_time = (
        time.perf_counter() - retrieval_start
    ) * 1000

    logger.info(
        "Retrieval: %.2f ms",
        retrieval_time,
    )
    
    sources = [
        {
            "document": result["metadatas"][0][i]["document"],
            "chunk_index": result["metadatas"][0][i]["chunk_index"],
            "score": result["distances"][0][i],
            "text": result["documents"][0][i],
        }
        for i in range(len(result["documents"][0]))
    ]

    retrieved_context = "\n\n".join(result["documents"][0])

    prompt_start = time.perf_counter()

    dynamic_prompt = prompt_builder(retrieved_context, question)

    prompt_time = (
        time.perf_counter() - prompt_start
    ) * 1000

    logger.info(
        "Prompt Building: %.2f ms",
        prompt_time,
    )
    
    gemini_start = time.perf_counter()

    try:
        response = ai_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=dynamic_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.2
            )
        )

    except Exception as e:
        logger.exception(
            "Gemini generation failed."
        )

        raise LLMError(
            "Failed to generate AI response."
        ) from e

    gemini_time = (
        time.perf_counter() - gemini_start
    ) * 1000

    logger.info(
        "Gemini Generation: %.2f ms",
        gemini_time,
    )

    total_time = (
        time.perf_counter() - request_start
    ) * 1000

    logger.info(
        "Total Request: %.2f ms",
        total_time,
    )

    return {
        "answer": response.text,
        "sources": sources
    }