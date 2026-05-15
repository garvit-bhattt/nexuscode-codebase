# AI Viva System (β)

An AI-powered viva (oral exam) platform that runs **100% locally**.
No APIs, no cloud services, no internet needed.

## Architecture

```
┌─────────────────────────────────────────────┐
│              Viva Orchestrator              │
│  Coordinates all agents, shares 1 LLM       │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────────┐  ┌──────────────────┐    │
│  │  RAG Agent   │  │  Question Agent  │    │
│  │  (LlamaIndex)│  │  (LLM + RAG)     │    │
│  └──────────────┘  └──────────────────┘    │
│                                             │
│  ┌──────────────────┐  ┌──────────────┐    │
│  │  Evaluation Agt  │  │  Voice Agt   │    │
│  │  (LLM scoring)   │  │  (Coqui TTS) │    │
│  └──────────────────┘  └──────────────┘    │
│                                             │
│  ┌──────────────────────────────────────┐   │
│  │   LLM Backend (llama-cpp-python)     │   │
│  │   Loads GGUF model directly in-proc  │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

## How It Works

### 1. Document Processing
- Mentor uploads PDFs/DOCX/TXT
- LlamaIndex reads them, chunks them, builds a vector index locally
- Uses `BAAI/bge-small-en-v1.5` embeddings (runs on CPU, no GPU needed)

### 2. Question Generation (Agent)
- RAG agent retrieves relevant context from documents
- Question agent prompts the local LLM with RAG context
- LLM generates questions at specified difficulty (easy/medium/hard)
- Each question has: approach, complexity, code phases

### 3. Answer Evaluation (Agent)
- For each phase, the LLM evaluates the student's response
- Scoring rubric: approach (25%), code quality (25%), complexity (20%), communication (15%), problem solving (15%)
- Fallback to template-based evaluation if LLM fails

### 4. Voice Cloning (Agent)
- Mentor records 3-10 seconds of their voice
- Coqui TTS (XTTS v2) clones the voice
- AI mentor speaks questions in the mentor's actual voice

### 5. Everything Local
- **LLM**: `llama-cpp-python` loads GGUF models directly in-process
- **RAG**: `llama-index` with `sentence-transformers` — no external services
- **Voice**: `TTS` (Coqui XTTS v2) — runs on GPU or CPU
- **No REST APIs, no servers, no internet**

## Setup

```bash
# 1. Download a GGUF model
mkdir -p /models
wget -O /models/llama-3.1-8b-instruct.Q4_K_M.gguf \
  https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf

# 2. Install deps
pip install -r backend/requirements.txt

# 3. Configure in .env
VIVA_MODELS_DIR=/models
VIVA_MODEL_NAME=llama-3.1-8b-instruct.Q4_K_M.gguf

# 4. Run
python manage.py runserver
```

## Recommended Models

| Model | File Size | Quality | RAM |
|-------|-----------|---------|-----|
| Llama 3.1 8B Q4_K_M | ~4.7 GB | Excellent | 8 GB |
| Qwen 2.5 7B Q4_K_M | ~4.1 GB | Great | 8 GB |
| Mistral 7B Q4_K_M | ~4.1 GB | Very Good | 8 GB |
| Phi-3 14B Q4_K_M | ~8.2 GB | Excellent | 16 GB |
| DeepSeek Coder V2 Lite Q4 | ~5.5 GB | Great for code | 12 GB |

## Directory Structure

```
viva_beta/
├── backend/viva/
│   ├── ml/                       # AI agents
│   │   ├── llm_backend.py        # Direct LLM loading (no APIs)
│   │   ├── rag_agent.py          # LlamaIndex RAG pipeline
│   │   ├── question_agent.py     # Question generation agent
│   │   ├── evaluation_agent.py   # Answer evaluation agent
│   │   ├── voice_agent.py        # Voice cloning (Coqui TTS)
│   │   └── orchestrator.py       # Coordinator for all agents
│   ├── models.py                 # Django models
│   ├── views.py                  # API endpoints
│   └── ...
├── frontend/                     # Vue 2 components
└── integration/                  # Integration guide
```
