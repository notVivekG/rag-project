import os
from dotenv import load_dotenv

load_dotenv()

MODEL_NAME = os.getenv("MODEL_NAME")
COLLECTION_NAME = os.getenv("COLLECTION_NAME")
DB_PATH = os.getenv("DB_PATH")
PDF_PATH = os.getenv("PDF_PATH")
GEMINI_MODEL = os.getenv("GEMINI_MODEL")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEBUG = True
TOP_K = 5
CHUNK_SIZE = 400
CHUNK_OVERLAP = 100
TEMPERATURE = 0.2