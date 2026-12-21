# Deploying Student2Job on AWS

Two services to deploy:
- **Next.js frontend** → AWS Amplify (easiest) or EC2
- **Python FastAPI ML backend** → AWS EC2 (needs scikit-learn, models ~500 MB RAM)

---

## Architecture

```
Browser → AWS Amplify (Next.js) → /api/* routes (Next.js API)
                                 → ML_BACKEND_URL (FastAPI on EC2)
                                 → Firebase (Auth, DB)
```

---

## Part 1 — ML Backend on EC2

The Python backend needs at least 2 GB RAM (transformers models). Use `t3.small` minimum, `t3.medium` recommended.

### 1.1 Launch EC2

1. Go to **EC2 → Launch Instance**
2. Choose **Ubuntu 22.04 LTS** (free tier eligible for t3.micro, but use t3.small for the ML models)
3. Instance type: `t3.small` (2 vCPU, 2 GB RAM)
4. Create or select a key pair — download the `.pem` file
5. Security Group — add these inbound rules:
   - SSH: port 22, source My IP
   - Custom TCP: port 8000, source `0.0.0.0/0` (or restrict to your Amplify app's IP range)
6. Storage: 20 GB gp3 (models are large)
7. Launch

### 1.2 Connect and set up Python

```bash
# Connect
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>

# Update and install Python
sudo apt update && sudo apt upgrade -y
sudo apt install python3-pip python3-venv git -y

# Clone your repo (or upload files via scp)
git clone https://github.com/YOUR_USERNAME/student2job.git
cd student2job/nextjs-app/ml-backend

# Create virtualenv
python3 -m venv venv
source venv/bin/activate

# Install dependencies (this downloads scikit-learn, transformers, etc.)
pip install -r requirements.txt
```

### 1.3 Create the .env file

```bash
nano .env
```

Add your environment variables (same as your local `.env`):

```
GEMINI_API_KEY=your_key_here
```

### 1.4 Run with systemd (keeps it alive on restart)

```bash
sudo nano /etc/systemd/system/mlbackend.service
```

Paste this (replace paths):

```ini
[Unit]
Description=Student2Job ML Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/student2job/nextjs-app/ml-backend
Environment="PATH=/home/ubuntu/student2job/nextjs-app/ml-backend/venv/bin"
ExecStart=/home/ubuntu/student2job/nextjs-app/ml-backend/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable mlbackend
sudo systemctl start mlbackend

# Check it's running
sudo systemctl status mlbackend
curl http://localhost:8000/health
```

Your ML backend is now live at `http://<EC2_PUBLIC_IP>:8000`.

**Security note:** For production, put this behind an Application Load Balancer with HTTPS. For a final-year project demo, the HTTP endpoint is fine.

---

## Part 2 — Next.js Frontend on AWS Amplify

Amplify handles builds, deploys, and HTTPS automatically. It's the fastest path for Next.js.

### 2.1 Push your code to GitHub

Make sure your repo is on GitHub. Amplify pulls from it on every push.

```bash
# In your project root
git add .
git commit -m "prepare for AWS deployment"
git push origin main
```

### 2.2 Connect to Amplify

1. Go to **AWS Amplify → New App → Host Web App**
2. Choose **GitHub** → authorize → select your repo → select branch `main`
3. Amplify auto-detects Next.js. The build settings should be:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - cd nextjs-app
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: nextjs-app/.next
       files:
         - '**/*'
     cache:
       paths:
         - nextjs-app/node_modules/**/*
   ```
4. Click **Next**

### 2.3 Add environment variables

In Amplify → your app → **Environment Variables**, add every key from your `.env.local`:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | your firebase key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | your-project.firebaseapp.com |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | your-project-id |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | your-project.appspot.com |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | ... |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | ... |
| `GEMINI_API_KEY` | ... |
| `FIREBASE_ADMIN_PROJECT_ID` | ... |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | ... |
| `FIREBASE_ADMIN_PRIVATE_KEY` | `"-----BEGIN PRIVATE KEY-----\n..."` (keep the quotes) |
| `JWT_SECRET` | a long random string |
| `ADMIN_EMAIL` | your admin email |
| `ADMIN_PASSWORD` | your admin password |
| `ML_BACKEND_URL` | `http://<EC2_PUBLIC_IP>:8000` |

### 2.4 Deploy

Click **Save and deploy**. Amplify builds and deploys. Takes 3–5 minutes. You get a URL like `https://main.d1abc123.amplifyapp.com`.

### 2.5 Add custom domain (optional)

Amplify → Domain Management → Add domain → enter your domain → follow DNS instructions.

---

## Part 3 — Update Firebase Authorized Domains

Once you have your Amplify URL, go to **Firebase Console → Authentication → Settings → Authorized domains** and add:
- `main.d1abc123.amplifyapp.com` (your Amplify URL)
- Your custom domain if you added one

---

## Part 4 — Verify everything works

```bash
# Check ML backend
curl https://main.d1abc123.amplifyapp.com/api/eligibility \
  -X POST -H "Content-Type: application/json" \
  -d '{"cgpa": 8.5, "skills": "Python, Java, DSA"}'

# Should return JSON with tier, companies, skill_gaps
```

---

## Cost estimate (monthly, ap-south-1 Mumbai)

| Service | Spec | Cost |
|---------|------|------|
| EC2 t3.small | 2 vCPU 2GB, 24/7 | ~$15/mo |
| Amplify | Build minutes + hosting | ~$1–3/mo |
| Data transfer | 10 GB/mo | ~$1/mo |
| **Total** | | **~$17–19/mo** |

For a final-year project demo that doesn't run 24/7, you can **stop the EC2** when not presenting — cost drops to <$1/mo for storage only.

---

## Quick checklist before deploying

- [ ] `.env.local` is in `.gitignore` (never commit secrets)
- [ ] Firebase project created and all keys copied
- [ ] EC2 security group allows port 8000 from anywhere (or from Amplify's IP)
- [ ] `ML_BACKEND_URL` in Amplify env vars points to `http://<EC2_PUBLIC_IP>:8000`
- [ ] Firebase authorized domains includes the Amplify URL
- [ ] The ML backend systemd service is running: `sudo systemctl status mlbackend`
