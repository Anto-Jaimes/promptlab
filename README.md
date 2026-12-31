# 🤖 PromptLab — AI Prompt Studio (Preact + Hono)

![Preact](https://img.shields.io/badge/Preact-673AB8?style=flat&logo=preact&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-E36002?style=flat&logo=hono&logoColor=white)

🇺🇸 **English:** AI Prompt Studio built with **Preact + TypeScript + Tailwind CSS** on the frontend and **Hono + Node.js + TypeScript** on the backend. Create reusable prompt templates with dynamic `{{variables}}`, filter by LLM (**Gemini, Claude, ChatGPT, DeepSeek**), estimate tokens, and test prompt interpolation live.

🇪🇸 **Español:** Estudio de gestión y prueba de prompts para IA construido con **Preact + TypeScript + Tailwind CSS** en el frontend y **Hono + Node.js + TypeScript** en el backend. Permite crear plantillas con variables `{{dinamicas}}`, filtrar por modelo (**Gemini, Claude, ChatGPT, DeepSeek**), estimar tokens y probar la interpolación en vivo.

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/prompts` | List prompt templates (`?model=`, `?category=`, `?search=`) |
| `POST` | `/api/prompts` | Create template with automatic `{{variable}}` detection |
| `POST` | `/api/prompts/:id/run` | Interpolate variables, estimate tokens & run preview |
| `DELETE` | `/api/prompts/:id` | Delete a template |

---

## 🚀 Quick Start / Ejecución local

```bash
# 1. Backend (Hono)
cd backend && npm install && npm run dev

# 2. Frontend (Preact)
cd frontend && npm install && npm run dev
```
