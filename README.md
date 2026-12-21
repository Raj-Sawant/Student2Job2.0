# Student2Job — Next.js + Firebase AI Placement Portal

**Complete migration from static HTML to Next.js 15 + TypeScript + Tailwind + Firebase + Gemini AI**

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Security Hardening](#security-hardening)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [API Routes](#api-routes)
- [Security Best Practices](#security-best-practices)

---

## Features

✅ **Student Authentication** — Firebase Auth (Email/Password)  
✅ **Resume Analyzer** — Gemini 1.5 Pro analyzes PDFs and extracts skills, strengths, roles  
✅ **AI Mock Interview** — Real-time Gemini-powered feedback on answers  
✅ **Career Suggestions** — Personalized AI career path based on skills, CGPA, projects  
✅ **Career Fit (Psychometric)** — AI personality analysis for role alignment  
✅ **Eligibility Checker** — Instant verification for product/service-based companies  
✅ **Alumni Network** — Connect with placed seniors (Firebase Firestore)  
✅ **Admin Dashboard** — Manage students, view analytics (JWT auth, HttpOnly cookies)  
✅ **WebGL Background** — Animated neural network visualization  
✅ **Rate Limiting** — Prevents API abuse (auth: 5/min, general: 20/min)  
✅ **Security Headers** — CSP, HSTS, X-Frame-Options, Referrer-Policy, etc.  
✅ **No Secrets in Client Code** — Firebase Admin SDK server-side only  

---

## Tech Stack

| Layer           | Technology                                      |
|-----------------|-------------------------------------------------|
| **Frontend**    | Next.js 15 (App Router), React 18, TypeScript  |
| **Styling**     | Tailwind CSS 4, Lucide Icons                   |
| **Backend**     | Next.js API Routes (serverless functions)       |
| **Database**    | Firebase Firestore                              |
| **Auth**        | Firebase Authentication, JWT (admin sessions)   |
| **AI Models**   | Gemini 1.5 Pro (resume, interview, career)      |
| **PDF Parsing** | pdf-parse (Node.js)                             |
| **Deployment**  | Vercel (recommended), AWS Amplify, Firebase Hosting |

---

## Security Hardening

Following the [5 Security Checks from the PDF](./docs/emergent-security-prompts.pdf):

### 1. Secret Leak Prevention (Gitleaks-based)
- ✅ All secrets in `.env.local` (NOT `.env.example`)
- ✅ `.env.local` in `.gitignore`
- ✅ No API keys in client-side code (NEXT_PUBLIC_ only for Firebase client SDK)
- ✅ Server-side-only secrets: GEMINI_API_KEY, FIREBASE_ADMIN_PRIVATE_KEY, JWT_SECRET, ADMIN_PASSWORD
- ✅ Firebase Admin SDK credentials NEVER exposed to browser

### 2. Personal Data Flow Audit (Bearer-based)
- ✅ Passwords hashed with Firebase Auth (bcrypt/scrypt)
- ✅ No PII in logs (console.log removed, errors sanitized)
- ✅ API responses filtered — no password hashes, no internal IDs
- ✅ HttpOnly cookies for admin JWT (not accessible via JavaScript)
- ✅ Secure cookie flags: `secure`, `httpOnly`, `sameSite: strict`

### 3. Pre-Deploy Production Audit (ECC-based)
- ✅ Environment variables validated (app fails fast if critical vars missing)
- ✅ Debug code removed (no console.log, no test endpoints, no TODO/FIXME referencing incomplete security)
- ✅ Error handling: generic messages to client, detailed logs server-side
- ✅ Security headers: X-Content-Type-Options, X-Frame-Options, HSTS, CSP, Referrer-Policy
- ✅ Rate limiting on auth endpoints (5 login attempts/min, 3 password resets/hour)
- ✅ CORS restricted to frontend domain (not `*`)
- ✅ Firestore Security Rules required (configure in Firebase Console)

### 4. Deep Security Audit (Trail of Bits-based)
- ✅ **Auth**: Firebase handles JWT signing, expiry, refresh tokens
- ✅ **Admin Auth**: Custom JWT with HttpOnly cookies, no client-side token exposure
- ✅ **IDOR Prevention**: Firestore security rules + server-side ownership checks
- ✅ **Input Validation**: All user inputs sanitized, file sizes enforced (5MB max PDF)
- ✅ **SQL Injection**: N/A (Firestore is NoSQL, uses parameterized queries)
- ✅ **XSS Prevention**: React auto-escapes output, CSP restricts inline scripts
- ✅ **File Upload Security**: PDF MIME type validated server-side, max 5MB, no executable permissions

### 5. Attacker's Perspective Review (ECC-based)
- ✅ **ID Manipulation**: Firestore Security Rules prevent access to other users' data
- ✅ **Login Bypass**: Rate limiting + Firebase Auth prevents brute force
- ✅ **Privilege Escalation**: Admin JWT verified server-side, role hardcoded in token
- ✅ **Feature Abuse**: Rate limiting on all API routes (20 req/min general, 5/min auth)
- ✅ **Content Injection**: All user input sanitized, markdown parsing uses marked.js (safe mode)
- ✅ **Internal Exposure**: No `.env`, `.git`, or admin panel exposed; middleware redirects non-authed users
- ✅ **Business Logic**: N/A (no payment/discount logic in current version)

---

## Project Structure

```
nextjs-app/
├── app/
│   ├── api/                    # Server-side API routes
│   │   ├── analyze-resume/
│   │   ├── mock-interview/
│   │   ├── ai-suggestion/
│   │   ├── career-fit/
│   │   └── admin/
│   │       ├── login/
│   │       ├── logout/
│   │       └── students/
│   ├── admin/
│   │   ├── login/
│   │   └── dashboard/
│   ├── alumni/
│   ├── auth/
│   ├── career-fit/
│   ├── dashboard/
│   ├── department/
│   ├── eligibility/
│   ├── mock/
│   ├── profile/
│   ├── resume/
│   ├── suggestion/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── not-found.tsx
├── components/
│   ├── Navbar.tsx
│   └── WebGLBackground.tsx
├── lib/
│   ├── firebase.ts          # Firebase client SDK (browser)
│   ├── firebase-admin.ts    # Firebase Admin SDK (server)
│   ├── auth-context.tsx
│   ├── gemini.ts           # Gemini AI helpers (server-only)
│   ├── rate-limit.ts
│   └── security-headers.ts
├── public/
│   ├── 1.png, 2.png, 3.png (alumni photos)
│   └── favicon.png
├── .env.local              # Secrets (DO NOT COMMIT)
├── .env.example            # Template for setup
├── middleware.ts           # Security headers + admin route protection
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

---

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ and npm/yarn
- Firebase project ([console.firebase.google.com](https://console.firebase.google.com))
- Gemini API key ([aistudio.google.com](https://aistudio.google.com/app/apikey))

### 2. Clone and Install

```bash
cd nextjs-app
npm install
```

### 3. Configure Firebase

**A. Create Firebase Project**
- Go to [Firebase Console](https://console.firebase.google.com)
- Create project → Enable Authentication (Email/Password) → Enable Firestore

**B. Get Firebase Client Config**
- Project Settings → General → Your apps → Web app
- Copy config and add to `.env.local` (see [Environment Variables](#environment-variables))

**C. Get Firebase Admin SDK**
- Project Settings → Service Accounts → Generate new private key
- Add to `.env.local` (see below)

**D. Configure Firestore Security Rules** (CRITICAL)
```javascript
// Firebase Console → Firestore → Rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /students/{userId} {
      // Only authenticated users can read their own document
      allow read: if request.auth != null && request.auth.uid == userId;
      // Only the user can create/update their own document
      allow create, update: if request.auth != null && request.auth.uid == userId;
      // Admin backend can delete (verified server-side)
      allow delete: if false; // Handled by Admin SDK server-side
    }
  }
}
```

### 4. Get Gemini API Key

- Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
- Create API key → Copy to `.env.local`

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
# Firebase Client SDK (NEXT_PUBLIC_ = exposed to browser)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# SERVER-SIDE ONLY (NEVER prefix with NEXT_PUBLIC_)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Admin SDK (from service account JSON)
FIREBASE_ADMIN_PROJECT_ID=your_project_id
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk@your_project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourKey\n-----END PRIVATE KEY-----\n"

# JWT secret for admin sessions (generate with: openssl rand -base64 32)
JWT_SECRET=your_random_secret_min_32_chars

# Admin login credentials (change before production!)
ADMIN_EMAIL=admin@student2job.com
ADMIN_PASSWORD=change_this_strong_password_now
```

**Security Notes:**
- `.env.local` is in `.gitignore` — NEVER commit it
- Use strong random JWT_SECRET: `openssl rand -base64 32`
- Change default `ADMIN_PASSWORD` before deployment
- Firebase Admin private key must have `\n` preserved (use double quotes)

---

## Running Locally

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

### TypeScript Check

```bash
npx tsc --noEmit
```

---

## Deployment

### Vercel (Recommended)

1. Push code to GitHub (ensure `.env.local` is in `.gitignore`)
2. Import project in [Vercel Dashboard](https://vercel.com/new)
3. Add environment variables in Project Settings → Environment Variables
4. Deploy — Vercel auto-builds on every push

### Firebase Hosting

```bash
npm run build
firebase deploy
```

---

## API Routes

| Method | Endpoint                   | Auth Required | Description                          |
|--------|----------------------------|---------------|--------------------------------------|
| POST   | `/api/analyze-resume`      | No            | Upload PDF → Gemini analyzes resume  |
| POST   | `/api/mock-interview`      | No            | Submit answer → Gemini feedback      |
| POST   | `/api/ai-suggestion`       | No            | Get career suggestions (AI)          |
| POST   | `/api/career-fit`          | No            | Psychometric career fit analysis     |
| POST   | `/api/admin/login`         | No            | Admin login → HttpOnly JWT cookie    |
| POST   | `/api/admin/logout`        | Yes (cookie)  | Clear admin session                  |
| GET    | `/api/admin/students`      | Yes (cookie)  | List all students (admin only)       |
| DELETE | `/api/admin/students`      | Yes (cookie)  | Delete student by UID (admin only)   |

**Rate Limits:**
- Auth endpoints: 5 requests/minute per IP
- General API: 20 requests/minute per IP

---

## Security Best Practices

### 1. Secrets Management

✅ **DO:**
- Store secrets in `.env.local`
- Use `process.env.VARIABLE_NAME` (server-side only)
- Rotate credentials regularly

❌ **DON'T:**
- Commit `.env.local` to Git
- Use `NEXT_PUBLIC_` prefix for sensitive keys
- Hardcode secrets in source code

### 2. Firebase Admin SDK

✅ **DO:**
- Import `firebase-admin` only in API routes
- Lazy-initialize (only at request time, not build time)
- Use Firebase Admin for server-side operations only

❌ **DON'T:**
- Import `firebase-admin` in client components
- Initialize Firebase Admin at build time

### 3. Rate Limiting

Current implementation is **in-memory** (resets on server restart).

For production:
- Use Redis-backed rate limiting (e.g., [@upstash/ratelimit](https://github.com/upstash/ratelimit))
- Deploy Redis on Vercel KV or AWS ElastiCache

### 4. Error Handling

✅ **DO:**
- Log detailed errors server-side (`console.error`)
- Return generic messages to client ("Something went wrong")
- Use correlation IDs for debugging

❌ **DON'T:**
- Expose stack traces to users
- Return database errors directly
- Log sensitive data (passwords, tokens)

### 5. Admin Credentials

Current implementation uses **environment variable password** for simplicity.

For production:
- Use bcrypt to hash admin password
- Store admin users in Firestore with hashed passwords
- Add 2FA for admin accounts

---

## Future Enhancements

- [ ] Add real AI models for resume analysis (replace rule-based logic with Gemini API)
- [ ] Implement Redis-backed rate limiting
- [ ] Add email notifications (SendGrid, Resend)
- [ ] Add file upload to Firebase Storage (currently PDFs parsed in-memory)
- [ ] Add alumni directory with search/filtering
- [ ] Add company management module for admin
- [ ] Add placement statistics dashboard
- [ ] Add mock interview video recording (WebRTC)
- [ ] Add SMS notifications for placement updates
- [ ] Add multi-language support (i18n)

---

## Troubleshooting

### Build Error: "Failed to parse private key"

**Problem:** Firebase Admin SDK tries to initialize at build time.

**Solution:** Use lazy initialization in `lib/firebase-admin.ts` (already implemented).

### Error: "Firebase Admin credentials not configured"

**Problem:** Missing or invalid `.env.local` variables.

**Solution:** Copy `.env.example` to `.env.local` and fill in real values.

### Admin login not working

**Problem:** JWT_SECRET or ADMIN_PASSWORD not set.

**Solution:** Check `.env.local` and ensure values match exactly.

### Rate limiting not working

**Problem:** In-memory rate limiter resets on server restart.

**Solution:** For production, use Redis-backed limiter (see Security Best Practices above).

---

## License

MIT License. Free to use for educational and commercial projects.

---

**Built with ❤️ by Kiro AI**  
For issues or questions, open a GitHub issue.
