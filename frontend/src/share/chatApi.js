// Shared API helper for the chatbot backend

const API_BASE = "http://localhost:8000";

export async function sendChatMessage(message, userRole, userName, history = []) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      user_role: userRole,
      user_name: userName,
      current_page: window.location.pathname,
      history: history.map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text })),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Server error (${res.status})`);
  }

  const data = await res.json();
  return data.reply;
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return { online: false, ollama: false };
    const data = await res.json();
    return { online: true, ollama: data.ollama, models: data.models };
  } catch {
    return { online: false, ollama: false };
  }
}
