// Server-side only — Gemini AI helper
// This file must only be imported in API routes (app/api/*)
import { GoogleGenerativeAI } from "@google/generative-ai";

function getGeminiClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY environment variable is not set");
  return new GoogleGenerativeAI(key);
}

export async function generateWithGemini(prompt: string): Promise<string> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
}

export async function analyzeResumeWithGemini(resumeText: string): Promise<{
  skills: string[];
  strengths: string[];
  improvements: string[];
  roles: string[];
  score: number;
  summary: string;
}> {
  const prompt = `You are an expert career counselor and technical recruiter. Analyze this resume text and provide a structured JSON response.

Resume Text:
${resumeText.slice(0, 8000)}

Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
{
  "skills": ["skill1", "skill2"],
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "roles": ["role1", "role2"],
  "score": 75,
  "summary": "Brief 2-sentence professional summary"
}

Rules:
- skills: extract all technical skills mentioned
- strengths: what makes this candidate strong (max 4)
- improvements: what is missing or weak (max 4)
- roles: top 3 job roles this person fits
- score: 0-100 based on skills, experience, projects
- summary: professional assessment`;

  const text = await generateWithGemini(prompt);
  
  // Safely parse JSON — strip any markdown fences if present
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback if JSON parse fails
    return {
      skills: [],
      strengths: ["Resume uploaded successfully"],
      improvements: ["Could not parse AI response — try again"],
      roles: ["Software Developer"],
      score: 50,
      summary: "AI analysis could not be parsed. Please try again.",
    };
  }
}

export async function analyzeMockInterviewWithGemini(
  question: string,
  answer: string
): Promise<{ clarity: string; confidence: string; improvement: string; score: number; detailed_feedback: string }> {
  const prompt = `You are an expert interview coach at a top tech company. Evaluate this mock interview response.

Question: ${question}
Candidate Answer: ${answer}

Respond ONLY with valid JSON (no markdown):
{
  "clarity": "Good/Average/Needs Improvement",
  "confidence": "High/Medium/Low",
  "improvement": "Specific actionable improvement tip",
  "score": 75,
  "detailed_feedback": "2-3 sentences of constructive feedback"
}`;

  const text = await generateWithGemini(prompt);
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      clarity: "Good",
      confidence: "Medium",
      improvement: "Add specific examples from your experience",
      score: 60,
      detailed_feedback: "Your answer covers the basics but could benefit from more specific examples.",
    };
  }
}

export async function generateCareerSuggestionWithGemini(
  skills: string,
  cgpa: number,
  projects: string
): Promise<{ role: string; cgpa_msg: string; improve: string; courses: string; roadmap: string }> {
  const prompt = `You are a senior career counselor specializing in tech placements. Analyze this student's profile.

Skills: ${skills}
CGPA: ${cgpa}
Projects: ${projects}

Respond ONLY with valid JSON (no markdown):
{
  "role": "Best recommended job role",
  "cgpa_msg": "Brief CGPA assessment",
  "improve": "Top 2-3 skills to improve",
  "courses": "1-2 recommended course names",
  "roadmap": "4-week learning roadmap as newline-separated text"
}`;

  const text = await generateWithGemini(prompt);
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      role: "Software Developer",
      cgpa_msg: cgpa >= 7 ? "Good academic standing" : "Focus on improving CGPA",
      improve: "DSA, System Design, Git",
      courses: "CS50, The Odin Project",
      roadmap: "Week 1: DSA\nWeek 2: Language mastery\nWeek 3: Projects\nWeek 4: Interview prep",
    };
  }
}

export async function generateCareerFitWithGemini(
  strengths: string,
  interests: string,
  experience: string
): Promise<{ role: string; reason: string; skills: string; roadmap: string }> {
  const prompt = `You are a psychometric career assessment expert. Based on the student's profile, recommend the best career role.

Strengths: ${strengths}
Interests: ${interests}
Past Experience: ${experience}

Respond ONLY with valid JSON (no markdown):
{
  "role": "Best career role",
  "reason": "Why this role fits (2 sentences)",
  "skills": "Key skills to develop",
  "roadmap": "30-day learning roadmap (4 weeks, newline-separated)"
}`;

  const text = await generateWithGemini(prompt);
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      role: "Software Developer",
      reason: "Your profile aligns well with software development roles.",
      skills: "Python, DSA, System Design",
      roadmap: "Week 1: Foundations\nWeek 2: Core skills\nWeek 3: Projects\nWeek 4: Portfolio",
    };
  }
}
