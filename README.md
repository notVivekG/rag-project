# Resume RAG Assistant

**A full-stack Retrieval-Augmented Generation (RAG) chatbot that answers questions grounded in a resume PDF using local sentence embeddings, ChromaDB vector search, and Google Gemini.**

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-API-black?logo=flask)](https://flask.palletsprojects.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector%20Store-orange)](https://www.trychroma.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

# Hero

<p align="center">
  <img src="assets/logo.png" alt="Resume RAG Assistant Logo" width="180">
</p>

<p align="center">
  <b>Resume RAG Assistant</b><br>
  A Retrieval-Augmented Generation chatbot that answers questions grounded in your indexed resume.
</p>

---

## Architecture

<p align="center">
  <img src="assets/architecture.png" alt="Architecture Diagram" width="100%">
</p>

---

## Demo

<p align="center">
  <img src="assets/demo.gif" alt="Application Demo" width="100%">
</p>

---

## Overview

### Motivation

Recruiters and hiring managers often skim long resumes and miss details. Generic LLM chatbots can also **hallucinate** skills, projects, or experience that are not on the document.

### Solution

This project indexes a **resume PDF** into a local vector database and uses **semantic search** to retrieve the most relevant chunks for each user question. A **Gemini** model generates answers **only from retrieved context**, with explicit instructions to refuse when information is missing.

### How RAG helps

1. **Retrieve** — Embed the question and find similar resume chunks in ChromaDB.  
2. **Augment** — Inject those chunks (plus recent chat history) into the prompt.  
3. **Generate** — Gemini produces a grounded, Markdown-formatted reply and returns source metadata to the UI.

### Technologies

| Layer | Stack |
|-------|--------|
| Frontend | React, Vite, Tailwind CSS (`@tailwindcss/vite`), React Markdown |
| Backend | Flask, Flask-CORS |
| Embeddings | Sentence Transformers (`all-MiniLM-L6-v2`, loaded locally) |
| Vector DB | ChromaDB (`PersistentClient`) |
| LLM | Google Gemini (`google-genai` SDK) |
| Ingestion | PyPDF (`pypdf`) offline indexing script |

### Main capabilities

- Chat UI with conversation history 
- Markdown-rendered assistant answers
- Expandable **retrieved sources** with chunk index, distance score, and chunk text
- Structured logging and per-stage latency logging on the server
- Centralized configuration via environment variables and `config.py`

---

## Features

| Feature | Implemented | Notes |
|---------|:-----------:|-------|
| PDF parsing | ✅ | `indexing.py` via `PdfReader` |
| Text chunking | ✅ | Fixed size + overlap (`config.py`) |
| Sentence Transformers | ✅ | `SentenceTransformer(MODEL_NAME)` |
| Local embeddings | ✅ | `local_files_only=True` at query time |
| ChromaDB | ✅ | Persistent store under `DB_PATH` |
| Semantic search | ✅ | `collection.query` with query embeddings |
| Conversation history | ✅ | Frontend sends `history`; backend formats it in the prompt |
| Prompt engineering | ✅ | System instruction + structured user prompt |
| Markdown responses | ✅ | `react-markdown` in `App.jsx` |
| Source attribution | ✅ | `sources` array in API response |
| Flask REST API | ✅ | `POST /api/query` |
| React frontend | ✅ | Single-page chat in `App.jsx` |
| Tailwind CSS | ✅ | `@import "tailwindcss"` + Vite plugin |
| Logging | ✅ | `logger.py` + timing logs in `rag_services.py` |
| Configuration management | ✅ | `python-dotenv` + `config.py` |
| Exception handling | ✅ | `APIError`, `RetrievalError`, `LLMError` |
| Authentication | ❌ | — |
| Streaming responses | ❌ | — |
| Hybrid search / reranking | ❌ | — |
| Docker / deployment manifests | ❌ | — |

---

## Demo

- **Demo GIF:** `assets/demo.gif` *(placeholder)*
- **Demo video:** *(link placeholder)*

---

## Tech stack

| Category | Technology |
|----------|------------|
| **Frontend** | React, Vite  |
| **Backend** | Flask, Flask-CORS |
| **Embedding model** | `all-MiniLM-L6-v2` (Sentence Transformers) |
| **Vector database** | ChromaDB (persistent local client) |
| **LLM** | Google Gemini (`GEMINI_MODEL`, e.g. `gemini-3.1-flash-lite`) |
| **Programming languages** | Python, JavaScript (JSX) |
| **Frameworks / libraries** | `google-genai`, `pypdf`, `react-markdown` |
| **Styling** | Tailwind CSS v4-style pipeline via `@tailwindcss/vite` |

---

## Architecture

```mermaid
flowchart TD
    U[User] --> R[React Chat UI]
    R -->|POST /api/query| F[Flask API]
    F --> E[Sentence Transformer]
    E --> C[ChromaDB]
    C -->|Top-K chunks| P[Prompt builder]
    R -->|history last 6 turns| F
    P --> G[Google Gemini]
    G --> A[Answer + sources JSON]
    A --> R
```

<details>
<summary><strong>Offline indexing (run before first use)</strong></summary>

```mermaid
flowchart LR
    PDF[Resume PDF] --> PY[pypdf extract text]
    PY --> CH[Chunk text]
    CH --> EM[Encode chunks]
    EM --> DB[(ChromaDB collection)]
```

Run `python indexing.py` from `rag-backend/` after placing your PDF and configuring `PDF_PATH`.

</details>

---

## Folder structure

```text
rag-project/
├── assets
│   ├── architecture.png
│   ├── demo.gif
│   ├── logo.png
├── .gitignore
├── README.md
├── rag-backend/
│   ├── app.py                 # Flask entry + /api/query
│   ├── config.py              # Env-backed settings (TOP_K, chunking, etc.)
│   ├── indexing.py            # One-off PDF → ChromaDB indexer
│   ├── logger.py              # Logging configuration
│   ├── requirements.txt       # Pinned Python dependencies
│   ├── .env                   # Secrets & paths (gitignored)
│   ├── exceptions/
│   │   └── custom_exceptions.py
│   ├── services/
│   │   └── rag_services.py    # Retrieval + Gemini generation
│   └── resume_db/             # Chroma persistent data (local)
└── rag-frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── eslint.config.js
    ├── .env
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    ├── dist/                  # Production build output
    └── src/
        ├── App.jsx              # Chat UI
        ├── main.jsx
        ├── index.css            # Tailwind import
        └── services/
            └── api.js           # fetch wrapper for /api/query
```

---

## Installation

### 1. Clone

```bash
git clone https://github.com/notVivekG/rag-project.git
cd rag-project
```

### 2. Backend setup

```bash
cd rag-backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
```

Install pinned dependencies:

```bash
pip install -r requirements.txt
```

Core runtime packages include **Flask**, **flask-cors**, **python-dotenv**, **pypdf**, **sentence-transformers**, **chromadb**, and **google-genai** (see `requirements.txt` for full pinned versions).

Place your resume PDF in `rag-backend/` (or set an absolute path in `.env`).

### 3. Environment variables

Create `rag-backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
DB_PATH=./resume_db
MODEL_NAME=all-MiniLM-L6-v2
COLLECTION_NAME=my_resume_vectors
GEMINI_MODEL=gemini-3.1-flash-lite
PDF_PATH=Resume.pdf
```

`PDF_PATH` is loaded in `config.py` via `os.getenv("PDF_PATH")` and used by `indexing.py` when building the vector index.

### 4. Index the resume

```bash
cd rag-backend
python indexing.py
```

This deletes and recreates the Chroma collection, embeds all chunks, and writes metadata (`document`, `chunk_index`).

### 5. Run backend

```bash
python app.py
```

Flask serves on **http://127.0.0.1:5000** by default (`DEBUG=True` in `config.py`).

### 6. Frontend setup

```bash
cd rag-frontend
npm install
```

Create `rag-frontend/.env` (optional; defaults to localhost):

```env
REACT_APP_API_URL=http://localhost:5000/api/query
```

### 7. Run frontend

```bash
npm run dev
```

Open the URL Vite prints (typically **http://localhost:5173**).

---

## API documentation

### `POST /api/query`

Ask a question against the indexed resume.

| | |
|---|---|
| **URL** | `http://localhost:5000/api/query` |
| **Method** | `POST` |
| **Content-Type** | `application/json` |
| **CORS** | Enabled for all origins (`CORS(app)`) |

#### Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `question` | `string` | Yes | User question (non-empty after trim) |
| `history` | `array` | No | Prior turns: `{ "role": "user" \| "assistant", "content": "..." }` |

**Example request**

```json
{
  "question": "What programming languages are listed on the resume?",
  "history": [
    { "role": "user", "content": "Tell me about their education." },
    { "role": "assistant", "content": "They completed a B.S. in Computer Science..." }
  ]
}
```

#### Success response — `200 OK`

```json
{
  "answer": "The resume mentions **Python**, **JavaScript**, and **SQL** in the skills section.",
  "sources": [
    {
      "document": "Resume.pdf",
      "chunk_index": 3,
      "score": 0.412,
      "text": "...Skills: Python, JavaScript, SQL..."
    }
  ]
}
```

| Field | Description |
|-------|-------------|
| `answer` | Gemini-generated Markdown text |
| `sources` | Top-K retrieved chunks with Chroma distance in `score` |

#### Error responses

| Status | Condition | Example body |
|--------|-----------|--------------|
| **400** | Missing JSON body | `{ "error": "JSON Body is required" }` |
| **400** | Empty `question` | `{ "error": "Question is required" }` |
| **502** | Gemini failure | `{ "error": "Failed to generate AI response." }` |
| **503** | Vector search failure | `{ "error": "Unable to retrieve relevant documents." }` |
| **500** | Unhandled exception | `{ "error": "Internal Server Error" }` |

> If retrieval returns no documents, the service layer may return without a JSON body; the frontend expects `answer` and `sources` on success—ensure indexing completed before querying.

---

## RAG pipeline

| Step | Component | What happens |
|------|-----------|--------------|
| 1. PDF | `indexing.py` | Extract text from all pages with `pypdf` |
| 2. Chunking | `create_chunks()` | Sliding windows: **400** chars, **100** overlap |
| 3. Embedding | Sentence Transformers | Encode each chunk; store vectors in Chroma |
| 4. Storage | ChromaDB | IDs `chunk_{i}`, metadata `document`, `chunk_index` |
| 5. Retrieval | `rag_services.ask_question` | Encode query; `n_results=TOP_K` (**5**) |
| 6. Prompt construction | `prompt_builder(conversation, retrieved_context, question)` + `build_history` | Inject history, context, and question in order |
| 7. Gemini | `google.genai` | `generate_content` with system instruction, `temperature=0.2` |
| 8. Answer | Flask + React | JSON `{ answer, sources }` → Markdown UI |

---

## Prompt engineering

### System instruction

Defined in `rag_services.py` as `system_instruction`:

- Role: **AI Resume Assistant**
- Answer **only** from retrieved resume context
- Use conversation history **only** to resolve follow-ups (“it”, “that role”, etc.)
- **Do not invent** skills, projects, education, or experience
- If missing from context, reply exactly:  
  `"I am sorry, but that information is not available in the provided document."`
- Keep answers concise; use **Markdown**

### User prompt structure

The dynamic prompt is built with `prompt_builder(history, retrieved_context, question)` and includes labeled sections:

1. **Rules** (grounding, trust retrieved context over history when they conflict)
2. **Conversation history** (formatted `Role : content` lines from `build_history`)
3. **Retrieved resume context** (joined chunk texts)
4. **Current question**
5. **Answer** (model completion)

### Grounding strategy

- Retrieval is the **only** factual source in the prompt rules.
- Temperature is low (**0.2**) to reduce creative drift.
- Sources are returned to the client for transparency.

### Hallucination mitigation

- Explicit refusal template when context lacks the answer
- System + user rules repeated at both instruction and prompt level
- No tools or web search—closed book over indexed PDF only

---

## Retrieval pipeline

| Setting | Value | Location |
|---------|-------|----------|
| **Chunk size** | 400 characters | `config.CHUNK_SIZE` |
| **Overlap** | 100 characters | `config.CHUNK_OVERLAP` |
| **Top-K** | 5 | `config.TOP_K` |
| **Similarity search** | Embedding cosine/L2 via Chroma `query_embeddings` | `collection.query(...)` |
| **Metadata** | `document`, `chunk_index` | Set in `indexing.py` on `collection.add` |
| **Included fields** | `documents`, `distances`, `metadatas` | Query `include=` parameter |

---

## Error handling

| Layer | Behavior |
|-------|----------|
| **Validation** | Flask route checks JSON body and non-empty `question` → **400** |
| **Custom exceptions** | `RetrievalError` → **503**, `LLMError` → **502** |
| **Generic errors** | Logged with `logger.exception`; client sees **500** |
| **Frontend** | Client-side empty question check; displays server/network errors in a red banner |
| **Logging** | INFO logs for requests; timing for embedding, retrieval, prompt build, Gemini, total |

---

## Future improvements

These are **not** implemented today; they are sensible next steps:

- Hybrid search (BM25 + vectors)
- Streaming token responses (SSE or WebSocket)
- Cross-encoder reranking of Top-K chunks
- User authentication and per-user document stores
- Docker Compose for backend + frontend
- Cloud deployment (e.g. Render, Railway, GCP Cloud Run)
- Health check endpoint (`GET /health`)
- Return a structured JSON error when vector search yields no matching chunks (instead of an empty response body)

---

## Resume highlights

Use these ATS-friendly bullets on a resume or LinkedIn:

- **Developed** a full-stack Resume RAG Assistant with a React chat UI and Flask REST API grounded in PDF-derived vector search.
- **Engineered** an offline ingestion pipeline using PyPDF, fixed-size chunking, and Sentence Transformers embeddings stored in ChromaDB.
- **Implemented** semantic Top-K retrieval with metadata-rich source attribution exposed in the frontend for explainability.
- **Designed** layered prompt and system instructions to reduce hallucinations and enforce strict document-only answers.
- **Integrated** Google Gemini via the `google-genai` SDK with low-temperature generation and Markdown-formatted responses.
- **Built** conversation-aware querying by passing recent chat history to resolve follow-up questions in context.
- **Configured** environment-driven settings (model names, DB paths, chunk size, Top-K) using `python-dotenv` and centralized config.
- **Added** structured logging and latency instrumentation across embedding, retrieval, and LLM stages for observability.

---

## Key learnings

| Concept | Demonstrated by |
|---------|-----------------|
| **Semantic search** | Query embedding + Chroma similarity query |
| **Embeddings** | Local `all-MiniLM-L6-v2` encoding for chunks and questions |
| **RAG** | Retrieve chunks → augment prompt → generate with Gemini |
| **Prompt engineering** | Dual system/user rules, history handling, refusal strings |
| **Vector databases** | Persistent Chroma collections with chunk metadata |
| **REST APIs** | JSON `POST /api/query` contract between React and Flask |
| **React integration** | `fetch` API module, Markdown rendering, source disclosure UI |

---

## License

MIT License. See [LICENSE](LICENSE) 

---

## Contact

| | |
|---|---|
| **LinkedIn** | [Your LinkedIn URL](https://www.linkedin.com/in/vivek-kushwaha-59961828b) |
| **GitHub** | [@notVivekG](https://github.com/notVivekG) |
| **Email** | notvivekkushwaha@gmail.com |

---

<p align="center">
  <sub>Built with Flask · React · ChromaDB · Sentence Transformers · Google Gemini</sub>
</p>
