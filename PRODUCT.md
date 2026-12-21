# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Firebase Auth, Python ML backend (Flask), Lenis smooth scroll, @lucasmarkes/hairline.

## Users

Final-year engineering students (B.E./B.Tech, India) preparing for campus placements. They are under time pressure, anxious about eligibility, and unfamiliar with what companies expect. Secondary: TPO/admin staff who monitor student readiness.

## Product Purpose

An AI placement portal that gives students a complete self-service loop — resume analysis, mock interview, career suggestion, eligibility check, alumni network — using real ML models rather than rule-based advice. Success means a student finishes knowing exactly what to fix before their placement interview.

## Positioning

The only placement prep tool that runs real ML inference (RoBERTa for sentiment, BART for zero-shot classification, sentence-transformers for semantic matching) in a student's college context, with an admin view that lets TPOs see aggregate readiness data.

## Operating Context

Used on a laptop or desktop in a college computer lab or hostel; occasional mobile use. Students are logged in with Firebase (Google/GitHub/email). Sessions are short (10–20 min per tool). The backend is a local Python Flask server; the frontend talks to it via Next.js API routes.

## Capabilities and Constraints

- Resume analysis: TF-IDF cosine similarity, extracts skills, roles, strengths, improvements, score 0–100.
- Mock interview: RoBERTa sentiment analysis, scores clarity and confidence, 0–100 with grade.
- Career oracle: sentence-transformers/all-MiniLM-L6-v2 semantic role matching.
- Eligibility engine: CGPA + skills → company tier + skill gaps.
- Psychometric fit: DeBERTa-v3 NLI zero-shot classification.
- Alumni grid: static data, search, mentorship links.
- Admin dashboard: Firebase-backed student list, delete.
- All tool pages are inner "Operate" mode surfaces (task completion). Home and auth are "Persuade" surfaces.

## Brand Commitments

Name: Student2Job. Dark theme (#03030c background). Purple-indigo accent palette (violet-600, indigo-600). Geist Sans/Mono. The WebGL 3D wave background on the home page is a committed visual identity element.

## Evidence on Hand

Working ML backend at backend/app.py. Full Next.js app in nextjs-app/. Existing pages: /, /auth, /dashboard, /resume, /mock, /suggestion, /eligibility, /alumni, /career-fit, /department, /profile, /admin/dashboard, /admin/login.

## Product Principles

- Real models, not rules.
- Every tool gives actionable output, not just a score.
- Dark, focused, minimal chrome so the results are the page.
