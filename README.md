# Radhe Decoration Website

Full-stack event decoration website built with **FastAPI + MongoDB** (`backend/`) and **Vite + React 19 + TypeScript + Tailwind CSS** (`frontend/`).

## Quick Start (Local)
1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env   # fill in MONGO_URL, Clerk keys, EMERGENT_STORAGE_KEY
   pip install -r requirements.txt
   uvicorn server:app --host 0.0.0.0 --port 8001 --reload
   ```
2. **Frontend**:
   ```bash
   cd frontend
   cp .env.example .env   # fill in VITE_CLERK_PUBLISHABLE_KEY
   npm install
   npm run dev
   ```

## Deploy
- **Backend**: Render (`render.yaml` included)
- **Frontend**: Vercel (`frontend/vercel.json` included — update `YOUR-BACKEND-URL.onrender.com`)
