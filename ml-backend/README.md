# Student2Job — ML Backend (Python/FastAPI)

Each feature uses a dedicated pretrained HuggingFace model:

| Feature | Model | Task |
|---|---|---|
| Resume Analyzer | `facebook/bart-large-mnli` | Zero-shot role classification |
| Mock Interview | `cardiffnlp/twitter-roberta-base-sentiment-latest` | Confidence scoring |
| Career Suggestion | `sentence-transformers/all-MiniLM-L6-v2` | Semantic role matching |
| Career Fit | `cross-encoder/nli-deberta-v3-small` | Psychometric → role mapping |
| Eligibility | Rule-based + CGPA logic | Instant verification |

## Setup

```bash
cd ml-backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/analyze-resume` | Upload PDF → skills + roles |
| POST | `/api/mock-interview` | Answer → feedback + score |
| POST | `/api/ai-suggestion` | Skills/CGPA → career path |
| POST | `/api/career-fit` | Strengths/interests → role |
| POST | `/api/eligibility` | CGPA/skills → company tier |
| GET  | `/health` | Health check |
