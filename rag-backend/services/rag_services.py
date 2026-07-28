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
    TOP_K,
    TEMPERATURE,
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

system_instruction = """
You are an AI Resume Assistant.
Always answer using ONLY the retrieved resume context.
The conversation history exists only to resolve references such as "it", "they", "that", "those", "which one", etc.
Never invent skills, projects, education, certifications, or experience.
If the information cannot be found in the retrieved context, reply exactly:
"I am sorry, but that information is not available in the provided document."
Keep answers concise.
Avoid repeating the retrieved context.
Use Markdown formatting.
"""

def prompt_builder(history, retrieved_context, question):

    return f"""
You are an AI Resume Assistant.
Your task is to answer ONLY using the retrieved resume context.

==============================
RULES
==============================

1. Use Conversation History to understand follow-up questions.
2. Use Retrieved Resume Context as the ONLY source of truth.
3. If Conversation History and Retrieved Context appear different,
always trust the Retrieved Context.
4. Answer ONLY what the user asked.
Do not include extra information.
5. If the answer is not present in the retrieved context, reply exactly:
"I am sorry, but that information is not available in the provided document."
6. Format answers using Markdown.

==============================
Conversation History
==============================

{history}

==============================
Retrieved Resume Context
==============================

{retrieved_context}

==============================
Current Question
==============================

{question}

==============================
Answer
==============================
"""

def build_history(history):
    conversation = []
    for message in history:
        role = message["role"].capitalize()
        conversation.append(
            f"{role} : {message['content']}"
        )
    return "\n".join(conversation)

def ask_question(question: str, history: list) -> dict:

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
            n_results=TOP_K,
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

    conversation = build_history(history)

    dynamic_prompt = prompt_builder(conversation, retrieved_context, question)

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
                temperature=TEMPERATURE,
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