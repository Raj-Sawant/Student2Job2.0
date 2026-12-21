# Student2Job

AI-powered placement portal for final-year engineering students. Built with Next.js 16, TypeScript, and real ML models.

## Stack

- **Frontend** — Next.js 16 App Router, Tailwind CSS v4, Framer Motion, Lenis
- **Auth** — Firebase Authentication (Email, Google, GitHub)
- **ML Backend** — Python FastAPI, scikit-learn, sentence-transformers
- **AI** — Gemini 1.5 Pro, RoBERTa, DeBERTa-v3, BART

## Features

- Resume analyzer with zero-shot classification
- AI mock interview with sentiment scoring
- Career oracle via semantic role matching
- Eligibility checker (CGPA + skills)
- Alumni network
- Psychometric career fit
- Admin dashboard

## Setup

```bash
cp .env.example .env.local
# fill in Firebase and Gemini keys

npm install
npm run dev
```

ML backend:
```bash
cd ml-backend
pip install -r requirements.txt
uvicorn main:app --port 8000
```

## Environment Variables

See `.env.example` for the full list. Required keys:

- `NEXT_PUBLIC_FIREBASE_*` — Firebase client config
- `FIREBASE_ADMIN_*` — Firebase Admin SDK (server-side)
- `GEMINI_API_KEY` — Google AI Studio
- `JWT_SECRET` — Admin session signing
- `ML_BACKEND_URL` — Python backend URL (default: `http://localhost:8000`)

## Deployment

See `AWS_DEPLOY.md` for full AWS Amplify + EC2 instructions.
