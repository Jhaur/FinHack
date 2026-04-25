"""TrustCart Backend API — Chatbot endpoint powered by Ollama (llama3.2:3b)."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import httpx
import os
from pathlib import Path

from share.prompts import get_system_prompt

app = FastAPI(title="TrustCart API", version="1.0.0")

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve product images from /storage
STORAGE_DIR = Path(__file__).resolve().parent.parent / "storage"
if STORAGE_DIR.exists():
    app.mount("/storage", StaticFiles(directory=str(STORAGE_DIR)), name="storage")

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL = "llama3.2:3b"


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    user_role: str = "buyer"  # admin | seller | buyer
    user_name: str = "User"   # display name of the logged-in user
    current_page: str = ""    # current URL path the user is viewing
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str
    model: str


@app.get("/api/health")
async def health():
    """Health check — also verifies Ollama is reachable."""
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get("http://localhost:11434/api/tags")
            models = [m["name"] for m in r.json().get("models", [])]
            return {"status": "ok", "ollama": True, "models": models}
    except Exception:
        return {"status": "ok", "ollama": False, "models": []}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Send a message to the Ollama chatbot with role-aware system prompt."""
    system_prompt = get_system_prompt(req.user_role, req.user_name, req.current_page)

    # Build messages array for Ollama
    messages = [{"role": "system", "content": system_prompt}]

    # Add conversation history (last 10 messages to keep context manageable)
    for msg in req.history[-10:]:
        messages.append({"role": msg.role, "content": msg.content})

    # Add current user message
    messages.append({"role": "user", "content": req.message})

    try:
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(
                OLLAMA_URL,
                json={"model": MODEL, "messages": messages, "stream": False},
            )
            r.raise_for_status()
            data = r.json()
            reply = data.get("message", {}).get("content", "Sorry, I couldn't generate a response.")
            return ChatResponse(reply=reply, model=MODEL)
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="Ollama is not running. Please start it with: ollama serve")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Ollama took too long to respond. Try a shorter message.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")


@app.get("/api/images/{seller_name}/{product_name}")
async def list_product_images(seller_name: str, product_name: str):
    """List all images for a product from /storage/{seller}/{product}/."""
    product_dir = STORAGE_DIR / seller_name / product_name
    if not product_dir.exists():
        return {"images": []}

    IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"}
    images = []
    for f in sorted(product_dir.iterdir()):
        if f.is_file() and f.suffix.lower() in IMAGE_EXTS:
            images.append(f"/storage/{seller_name}/{product_name}/{f.name}")
    return {"images": images}
