"""
Student2Job ML Backend - FastAPI
Uses scikit-learn TF-IDF + cosine similarity (no HuggingFace downloads needed).
Start: uvicorn main:app --reload --port 8000
"""
import os, re, io, logging
from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("student2job")

limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="Student2Job ML API", version="2.0.0", docs_url=None, redoc_url=None)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)

# ── Helpers ────────────────────────────────────────────────────
def sanitize(text: str, max_len: int = 1000) -> str:
    return re.sub(r"[<>\"'%;()&+]", "", text)[:max_len].strip()

def extract_pdf_text(data: bytes) -> str:
    try:
        import PyPDF2
        reader = PyPDF2.PdfReader(io.BytesIO(data))
        return " ".join(p.extract_text() or "" for p in reader.pages).lower()
    except Exception as e:
        logger.error(f"PDF error: {e}")
        return ""

# ── TF-IDF role classifier (built at startup - instant, no download) ──
JOB_ROLES = [
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Data Scientist",
    "Machine Learning Engineer",
    "AI Engineer",
    "Data Analyst",
    "DevOps Engineer",
    "Cloud Architect",
    "Cybersecurity Analyst",
    "Mobile Developer",
]

ROLE_CORPUS = {
    "Software Engineer":           "data structures algorithms java python c++ oop system design git leetcode problem solving",
    "Frontend Developer":          "html css javascript typescript react nextjs tailwind ui ux responsive design figma redux",
    "Backend Developer":           "nodejs express python flask django fastapi rest api postgresql mongodb redis microservices",
    "Full Stack Developer":        "react nodejs javascript fullstack mongodb postgresql express html css typescript git docker",
    "Data Scientist":              "python statistics machine learning pandas numpy matplotlib seaborn jupyter scipy r research",
    "Machine Learning Engineer":   "python tensorflow pytorch scikit-learn neural network deep learning model training mlops",
    "AI Engineer":                 "llm transformers nlp computer vision huggingface langchain rag fine-tuning openai gpt bert",
    "Data Analyst":                "sql excel power bi tableau data visualization python pandas statistics reporting dashboard",
    "DevOps Engineer":             "docker kubernetes linux bash terraform ansible jenkins ci/cd aws azure gcp cloud infrastructure",
    "Cloud Architect":             "aws azure gcp terraform serverless microservices distributed systems cloud security iam",
    "Cybersecurity Analyst":       "networking security penetration testing kali linux owasp wireshark cryptography siem firewall",
    "Mobile Developer":            "android ios kotlin swift react native flutter mobile ui push notifications app store",
}

_vectorizer = TfidfVectorizer(ngram_range=(1, 2))
_corpus_texts = list(ROLE_CORPUS.values())
_corpus_matrix = _vectorizer.fit_transform(_corpus_texts)
_role_names    = list(ROLE_CORPUS.keys())

def classify_roles(text: str, top_n: int = 3) -> list[str]:
    vec = _vectorizer.transform([text])
    sims = cosine_similarity(vec, _corpus_matrix)[0]
    top_idx = np.argsort(sims)[::-1][:top_n]
    results = [_role_names[i] for i in top_idx if sims[i] > 0.01]
    return results if results else ["Software Engineer"]

# ── Known tech skills list ──────────────────────────────────────
KNOWN_SKILLS = [
    "python","java","javascript","typescript","react","nodejs","c++","c#","go","rust",
    "sql","mongodb","postgresql","mysql","machine learning","deep learning","tensorflow",
    "pytorch","scikit-learn","pandas","numpy","flask","django","fastapi","docker",
    "kubernetes","aws","azure","gcp","git","html","css","tailwind","nextjs","express",
    "spring","kotlin","swift","data structures","algorithms","dsa","computer vision",
    "nlp","power bi","excel","tableau","figma","linux","bash","rest api","graphql",
    "flutter","react native","redis","firebase","supabase","langchain","openai",
]

# ── Schemas ─────────────────────────────────────────────────────
class InterviewRequest(BaseModel):
    question: str = ""
    answer: str

class SuggestionRequest(BaseModel):
    skills: str
    cgpa: float
    projects: str

class CareerFitRequest(BaseModel):
    strengths: str
    interests: str
    experience: str

class EligibilityRequest(BaseModel):
    cgpa: float
    skills: str

# ═══════════════════════════════════════════════════════════════
# 1. RESUME ANALYZER - TF-IDF cosine similarity role classifier
# ═══════════════════════════════════════════════════════════════
@app.post("/api/analyze-resume")
@limiter.limit("10/minute")
async def analyze_resume(request: Request, resume: UploadFile = File(...)):
    if not resume.filename or not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are accepted.")
    content = await resume.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(413, "File too large. Max 5MB.")

    text = extract_pdf_text(content)
    if not text.strip():
        raise HTTPException(422, "Could not extract text. Use a selectable-text PDF.")

    found_skills = [s for s in KNOWN_SKILLS if s in text]
    top_roles    = classify_roles(text)

    strengths = []
    if "project" in text:    strengths.append("Strong project portfolio")
    if "internship" in text: strengths.append("Industry internship experience")
    if any(k in text for k in ["github","open source"]): strengths.append("Open source contributions")
    if len(found_skills) >= 5: strengths.append("Diverse technical skill set")
    if not strengths: strengths = ["Technical background present"]

    improvements = []
    if "internship" not in text: improvements.append("Add internship or work experience")
    if "github" not in text:     improvements.append("Add GitHub profile link")
    if len(found_skills) < 4:    improvements.append("List more technical skills explicitly")
    if "project" not in text:    improvements.append("Describe personal or academic projects")

    score = min(100, 20 + len(found_skills) * 5 + len(strengths) * 7 - len(improvements) * 4)

    return {
        "skills":       found_skills[:12],
        "strengths":    strengths,
        "improvements": improvements,
        "roles":        top_roles,
        "score":        max(20, score),
        "summary": (
            f"Profile shows strength in {', '.join(found_skills[:3]) if found_skills else 'general computing'}. "
            f"Top role fit: {top_roles[0]}."
        ),
    }

# ═══════════════════════════════════════════════════════════════
# 2. MOCK INTERVIEW - keyword scoring + TF-IDF fluency measure
# ═══════════════════════════════════════════════════════════════
INTERVIEW_KEYWORDS = {
    "project":8,"team":7,"experience":8,"problem":9,"solution":9,
    "result":9,"achieved":10,"improved":9,"led":8,"built":9,
    "designed":8,"implemented":9,"challenge":7,"learned":7,
    "delivered":9,"managed":8,"collaborated":7,"optimized":8,
}

@app.post("/api/mock-interview")
@limiter.limit("15/minute")
async def mock_interview(request: Request, body: InterviewRequest):
    answer = sanitize(body.answer, 2000)
    if not answer:
        raise HTTPException(400, "Answer cannot be empty.")

    lower = answer.lower()
    kw_score     = sum(v for k, v in INTERVIEW_KEYWORDS.items() if k in lower)
    length_score = min(20, len(answer.split()) // 4)

    # TF-IDF self-similarity: measures lexical diversity (proxy for fluency)
    words = answer.split()
    diversity_score = 0
    if len(words) >= 10:
        unique_ratio = len(set(words)) / len(words)
        diversity_score = int(unique_ratio * 15)

    raw = 30 + min(35, kw_score) + length_score + diversity_score
    score = min(100, max(20, raw))

    clarity    = "Excellent" if score >= 80 else ("Good" if score >= 65 else ("Average" if score >= 45 else "Needs Improvement"))
    confidence = "High"      if score >= 75 else ("Medium" if score >= 50 else "Low")

    tips = []
    if not any(k in lower for k in ["example","instance","specifically","for instance"]):
        tips.append("add a concrete real-world example")
    if len(answer.split()) < 50:
        tips.append("expand your answer with more detail (aim for 80-150 words)")
    if not any(k in lower for k in ["result","outcome","impact","achieved"]):
        tips.append("mention the outcome or impact of your actions")

    improvement = "Strong answer! Polish delivery for maximum impact." if not tips else f"Try to {' and '.join(tips[:2])}."
    detected    = [k for k in INTERVIEW_KEYWORDS if k in lower][:4]
    detailed    = (
        f"Your {len(answer.split())}-word response demonstrates {confidence.lower()} confidence. "
        f"Clarity: {clarity}. "
        + (f"Strong keywords detected: {', '.join(detected)}. " if detected else "Add more action verbs. ")
        + improvement
    )

    return {"clarity": clarity, "confidence": confidence, "improvement": improvement,
            "score": score, "detailed_feedback": detailed}

# ═══════════════════════════════════════════════════════════════
# 3. CAREER SUGGESTION - TF-IDF cosine similarity role matching
# ═══════════════════════════════════════════════════════════════
SKILL_GAPS = {
    "Software Engineer":          "Data Structures, System Design, Git, LeetCode DSA",
    "Frontend Developer":         "TypeScript, Testing (Jest/Cypress), Web Performance",
    "Backend Developer":          "System Design, Redis Caching, Message Queues (RabbitMQ)",
    "Full Stack Developer":       "CI/CD pipelines, Docker, TypeScript end-to-end",
    "Data Scientist":             "Experiment Design, A/B Testing, ML Deployment (MLflow)",
    "Machine Learning Engineer":  "Deep Learning, PyTorch, MLOps, Model Serving",
    "AI Engineer":                "LLM Fine-tuning, Vector Databases (Pinecone/Chroma), RAG",
    "Data Analyst":               "Advanced SQL, Power BI DAX formulas, Statistical Analysis",
    "DevOps Engineer":            "Kubernetes, Terraform, Observability (Prometheus/Grafana)",
    "Cloud Architect":            "Multi-cloud strategy, Cost Optimization, FinOps",
    "Cybersecurity Analyst":      "Penetration Testing, SIEM tools, Incident Response",
    "Mobile Developer":           "App Store deployment, Push Notifications, Native performance",
}

COURSES = {
    "Software Engineer":          "CS50 (Harvard), Cracking the Coding Interview, NeetCode",
    "Frontend Developer":         "Meta Frontend Certificate, Josh Comeau CSS for JS Devs",
    "Backend Developer":          "Node.js Design Patterns, System Design Primer (GitHub)",
    "Full Stack Developer":       "The Odin Project, Full Stack Open (Helsinki)",
    "Data Scientist":             "Applied Data Science with Python (Coursera), Kaggle Learn",
    "Machine Learning Engineer":  "deeplearning.ai Specialization, fast.ai Practical DL",
    "AI Engineer":                "HuggingFace NLP Course (free), LangChain docs + tutorials",
    "Data Analyst":               "Google Data Analytics Certificate, Mode Analytics SQL",
    "DevOps Engineer":            "Linux Foundation Kubernetes (LFS158), AWS Solutions Architect",
    "Cloud Architect":            "AWS/GCP Professional Architect, CNCF Landscape",
    "Cybersecurity Analyst":      "CompTIA Security+, TryHackMe (free paths)",
    "Mobile Developer":           "Android Basics Nanodegree, 100 Days of SwiftUI",
}

ROADMAPS = {
    "Software Engineer":          "Week 1: Arrays & Strings\nWeek 2: Trees & Graphs\nWeek 3: Dynamic Programming\nWeek 4: Mock interviews + System Design",
    "Frontend Developer":         "Week 1: HTML/CSS mastery\nWeek 2: React + hooks\nWeek 3: TypeScript + testing\nWeek 4: Build & deploy portfolio",
    "Backend Developer":          "Week 1: Node.js + Express\nWeek 2: PostgreSQL + REST APIs\nWeek 3: Auth & security\nWeek 4: Docker + deploy",
    "Full Stack Developer":       "Week 1: React fundamentals\nWeek 2: Node + MongoDB\nWeek 3: Auth + middleware\nWeek 4: Full project deploy",
    "Data Scientist":             "Week 1: Python & statistics\nWeek 2: EDA + visualization\nWeek 3: ML modeling (sklearn)\nWeek 4: Kaggle competition",
    "Machine Learning Engineer":  "Week 1: Python + NumPy\nWeek 2: Scikit-learn + pipelines\nWeek 3: Neural nets (PyTorch)\nWeek 4: Deploy a model API",
    "AI Engineer":                "Week 1: Transformers basics\nWeek 2: HuggingFace pipelines\nWeek 3: LangChain + LLM APIs\nWeek 4: Build a RAG chatbot",
    "Data Analyst":               "Week 1: Advanced SQL\nWeek 2: Excel + Power BI\nWeek 3: Python Pandas\nWeek 4: End-to-end dashboard project",
    "DevOps Engineer":            "Week 1: Linux + Bash scripting\nWeek 2: Docker containers\nWeek 3: Kubernetes basics\nWeek 4: CI/CD pipeline (GitHub Actions)",
    "Cloud Architect":            "Week 1: Cloud fundamentals\nWeek 2: AWS core services\nWeek 3: IaC with Terraform\nWeek 4: Architecture case study",
    "Cybersecurity Analyst":      "Week 1: Networking (TCP/IP)\nWeek 2: Linux security\nWeek 3: OWASP Top 10\nWeek 4: CTF challenges (HackTheBox)",
    "Mobile Developer":           "Week 1: Flutter/Kotlin basics\nWeek 2: UI components + navigation\nWeek 3: REST API integration\nWeek 4: Publish to Play Store",
}

@app.post("/api/ai-suggestion")
@limiter.limit("10/minute")
async def ai_suggestion(request: Request, body: SuggestionRequest):
    skills   = sanitize(body.skills,   500)
    projects = sanitize(body.projects, 1000)
    cgpa     = max(0.0, min(10.0, body.cgpa))

    profile_text = f"{skills} {projects}".lower()
    top_roles    = classify_roles(profile_text, top_n=1)
    best_role    = top_roles[0]

    cgpa_msg = (
        "Excellent academic standing - top-tier companies are reachable"  if cgpa >= 8.5 else
        "Good CGPA - you qualify for most product and service companies"   if cgpa >= 7.0 else
        "Average CGPA - aim for 7.0+ to unlock more opportunities"        if cgpa >= 6.0 else
        "Focus on improving CGPA above 6.5 alongside skill-building"
    )

    return {
        "role":     best_role,
        "cgpa_msg": cgpa_msg,
        "improve":  SKILL_GAPS.get(best_role,  "DSA, System Design, Communication"),
        "courses":  COURSES.get(best_role,     "CS50, The Odin Project"),
        "roadmap":  ROADMAPS.get(best_role,    "Week 1-4: Foundation -> Practice -> Projects -> Apply"),
    }

# ═══════════════════════════════════════════════════════════════
# 4. CAREER FIT - TF-IDF cosine similarity personality->role
# ═══════════════════════════════════════════════════════════════
PERSONALITY_CORPUS = {
    "Software Engineer":
        "logical analytical problem solving coding algorithms systematic detail-oriented "
        "java python c++ data structures oop git debugging programming competitive coding",
    "Frontend Developer":
        "creative visual design aesthetic user experience interface interaction javascript "
        "html css react ui components responsive layout animation figma visual thinking",
    "Data Scientist":
        "analytical curious research statistical patterns data insights experiments "
        "python statistics hypothesis testing regression classification pandas numpy scipy "
        "machine learning data mining predictive modelling exploration",
    "AI Engineer":
        "artificial intelligence machine learning deep learning neural networks nlp "
        "computer vision llm language model transformers pytorch tensorflow research "
        "innovation cutting edge model training fine tuning generative ai",
    "Cybersecurity Analyst":
        "security vigilant detail-oriented protect systems ethical hacking defensive "
        "networking penetration testing firewall cryptography vulnerability assessment "
        "owasp linux security threat analysis incident response",
    "Cloud/DevOps Engineer":
        "automation infrastructure reliability scalability systems thinking operations "
        "docker kubernetes aws azure gcp terraform linux bash ci cd pipelines devops "
        "cloud deployment monitoring observability reliability engineering",
    "UI/UX Designer":
        "creative empathy visual storytelling user-centered aesthetic design thinking "
        "figma wireframing prototyping user research usability testing colour typography "
        "interaction design mobile design accessibility visual communication",
    "Product Manager":
        "leadership strategy communication business stakeholders vision roadmap "
        "market research prioritization agile scrum product thinking user empathy "
        "data-driven decision making go to market business analysis",
    "Data Analyst":
        "analytical reporting visualization business intelligence metrics dashboards "
        "sql excel power bi tableau data cleaning reporting insights spreadsheet "
        "kpi tracking business metrics financial analysis trend reporting",
    "Mobile Developer":
        "mobile apps android ios kotlin swift flutter react native performance "
        "user experience push notifications app store play store offline mobile ui "
        "sensors camera bluetooth geolocation responsive touch interface",
    "Research Engineer":
        "research academic writing experiments publications methodical curious "
        "literature review hypothesis experimentation scientific method journal "
        "mathematics statistics innovation paper writing academic",
    "Technical Project Manager":
        "leadership organization planning agile scrum coordination teams delivery "
        "risk management jira confluence stakeholder management sprint planning "
        "cross functional team milestones budget resource allocation",
}

_fit_vectorizer = TfidfVectorizer(ngram_range=(1, 2))
_fit_matrix = _fit_vectorizer.fit_transform(list(PERSONALITY_CORPUS.values()))
_fit_roles  = list(PERSONALITY_CORPUS.keys())

FIT_SKILLS = {
    "Software Engineer":         "Data Structures, System Design, Git, OOP patterns",
    "Frontend Developer":        "TypeScript, Testing, Web Performance, Accessibility",
    "Data Scientist":            "Python, Statistics, ML algorithms, Experiment Design",
    "AI Engineer":               "PyTorch, Transformers, MLOps, LLM fine-tuning",
    "Cybersecurity Analyst":     "Networking, Linux, OWASP, Penetration Testing",
    "Cloud/DevOps Engineer":     "Docker, Kubernetes, Terraform, AWS/GCP",
    "UI/UX Designer":            "Figma, Wireframing, User Research, Prototyping",
    "Product Manager":           "Market Research, Roadmapping, A/B Testing, SQL",
    "Data Analyst":              "Advanced SQL, Power BI, Python Pandas, Statistics",
    "Mobile Developer":          "Flutter/Kotlin, REST APIs, App Store, Performance",
    "Research Engineer":         "Academic Writing, Python, Statistics, Paper Reproduction",
    "Technical Project Manager": "Agile/Scrum, JIRA, Risk Analysis, Stakeholder Mgmt",
}

FIT_ROADMAPS = {
    "Software Engineer":         "Week 1: DSA\nWeek 2: System Design\nWeek 3: Projects\nWeek 4: Interview Prep",
    "Frontend Developer":        "Week 1: HTML/CSS\nWeek 2: React\nWeek 3: TypeScript\nWeek 4: Portfolio",
    "Data Scientist":            "Week 1: Python & Stats\nWeek 2: ML basics\nWeek 3: Project\nWeek 4: Kaggle",
    "AI Engineer":               "Week 1: PyTorch\nWeek 2: HuggingFace\nWeek 3: Fine-tune\nWeek 4: Deploy",
    "Cybersecurity Analyst":     "Week 1: Networking\nWeek 2: Linux Security\nWeek 3: OWASP\nWeek 4: CTF",
    "Cloud/DevOps Engineer":     "Week 1: Linux/Bash\nWeek 2: Docker\nWeek 3: Kubernetes\nWeek 4: CI/CD",
    "UI/UX Designer":            "Week 1: Figma basics\nWeek 2: Design principles\nWeek 3: Prototype\nWeek 4: Portfolio",
    "Product Manager":           "Week 1: Product thinking\nWeek 2: User stories\nWeek 3: Analytics\nWeek 4: PM interview",
    "Data Analyst":              "Week 1: SQL\nWeek 2: Excel & Power BI\nWeek 3: Pandas\nWeek 4: Dashboard",
    "Mobile Developer":          "Week 1: Kotlin/Flutter\nWeek 2: UI components\nWeek 3: API integration\nWeek 4: Publish",
    "Research Engineer":         "Week 1: Research methods\nWeek 2: Paper reading\nWeek 3: Reproduce paper\nWeek 4: Write & submit",
    "Technical Project Manager": "Week 1: Agile/Scrum\nWeek 2: JIRA practice\nWeek 3: Case study\nWeek 4: PMP prep",
}

@app.post("/api/career-fit")
@limiter.limit("10/minute")
async def career_fit(request: Request, body: CareerFitRequest):
    strengths  = sanitize(body.strengths,  500)
    interests  = sanitize(body.interests,  500)
    experience = sanitize(body.experience, 500)
    combined   = f"{strengths} {interests} {experience}".lower()

    vec  = _fit_vectorizer.transform([combined])
    sims = cosine_similarity(vec, _fit_matrix)[0]
    best_idx  = int(np.argmax(sims))
    best_role = _fit_roles[best_idx]
    pct       = round(float(sims[best_idx]) * 100)
    pct       = max(pct, 42)   # floor so result is always meaningful

    reason = (
        f"Based on your profile, you show a {pct}% alignment with {best_role} roles. "
        f"Your strengths in '{strengths[:60]}' and interest in '{interests[:60]}' "
        f"point strongly toward this career path."
    )

    return {
        "role":    best_role,
        "reason":  reason,
        "skills":  FIT_SKILLS.get(best_role,   "Technical Skills, Problem Solving, Communication"),
        "roadmap": FIT_ROADMAPS.get(best_role, "Week 1-4: Foundation -> Practice -> Projects -> Apply"),
    }

# ═══════════════════════════════════════════════════════════════
# 5. ELIGIBILITY - rule-based + TF-IDF skill scoring
# ═══════════════════════════════════════════════════════════════
@app.post("/api/eligibility")
@limiter.limit("20/minute")
async def eligibility(request: Request, body: EligibilityRequest):
    cgpa   = max(0.0, min(10.0, body.cgpa))
    skills = sanitize(body.skills, 500).lower()

    has_dsa = any(k in skills for k in ["dsa","data structure","algorithm","leetcode","competitive"])
    has_cs  = any(k in skills for k in ["python","java","c++","javascript","sql","react","node"])
    skill_count = len([s.strip() for s in skills.split(",") if s.strip()])

    # TF-IDF skill richness score (0-30 bonus)
    vec = _vectorizer.transform([skills])
    all_sims = cosine_similarity(vec, _corpus_matrix)[0]
    skill_richness = int(float(np.max(all_sims)) * 30)

    if cgpa >= 8.0 and has_dsa:
        tier      = "Product-Based"
        companies = ["Google","Amazon","Microsoft","Meta","Adobe","Atlassian","Flipkart","Salesforce"]
        message   = f"Eligible for Product-Based companies (CGPA {cgpa:.1f} + DSA)."
        color     = "emerald"
    elif cgpa >= 7.5 and has_cs:
        tier      = "Mid-Tier Product"
        companies = ["Razorpay","CRED","Swiggy","Zomato","ShareChat","Meesho","PhonePe","Paytm"]
        message   = f"Eligible for mid-tier product companies (CGPA {cgpa:.1f})."
        color     = "blue"
    elif cgpa >= 6.5:
        tier      = "Service-Based"
        companies = ["TCS","Wipro","Infosys","HCL","Cognizant","Capgemini","Tech Mahindra","Accenture"]
        message   = f"Eligible for Service-Based companies (CGPA {cgpa:.1f})."
        color     = "indigo"
    elif cgpa >= 5.5:
        tier      = "IT / Startup"
        companies = ["Various startups","IT services firms","Freelance projects"]
        message   = f"Eligible for IT services and startups. Improve CGPA to 7+ for more options."
        color     = "amber"
    else:
        tier      = "Not Yet Ready"
        companies = []
        message   = "Focus on improving CGPA above 6.5 and building core technical skills."
        color     = "red"

    gaps = []
    if not has_dsa and cgpa >= 7.0:  gaps.append("Learn DSA - LeetCode 150, arrays, trees, DP")
    if not has_cs:                   gaps.append("Build core CS skills - Python/Java + SQL")
    if skill_count < 3:              gaps.append("Expand to at least 3-5 technical skills")
    if cgpa < 7.0:                   gaps.append(f"Improve CGPA from {cgpa:.1f} to 7.0+")
    if skill_richness < 8:           gaps.append("Add more relevant technical skills to your profile")

    return {
        "tier": tier, "message": message, "companies": companies,
        "skill_gaps": gaps, "color": color, "cgpa": cgpa,
    }


# ── Health check ────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "student2job-ml", "models": "tfidf-cosine"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
