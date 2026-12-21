import { NextRequest } from "next/server";
import { apiLimiter } from "@/lib/rate-limit";
import { errorResponse, successResponse } from "@/lib/security-headers";

const ML_BACKEND = process.env.ML_BACKEND_URL ?? "http://localhost:8000";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!apiLimiter(ip).success) return errorResponse("Too many requests.", 429);

  try {
    const body   = await req.json();
    const skills   = String(body.skills   ?? "").trim().slice(0, 500);
    const cgpa     = parseFloat(body.cgpa  ?? "0");
    const projects = String(body.projects ?? "").trim().slice(0, 1000);

    if (!skills || isNaN(cgpa) || !projects)
      return errorResponse("Please provide skills, CGPA, and projects.", 400);
    if (cgpa < 0 || cgpa > 10)
      return errorResponse("CGPA must be between 0 and 10.", 400);

    const mlRes = await fetch(`${ML_BACKEND}/api/ai-suggestion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills, cgpa, projects }),
    });

    if (!mlRes.ok) {
      const err = await mlRes.json().catch(() => ({}));
      return errorResponse((err as {detail?: string}).detail ?? "ML inference failed.", mlRes.status);
    }

    return successResponse(await mlRes.json());
  } catch (err) {
    console.error("[ai-suggestion]", err);
    return errorResponse("Career suggestion failed. Ensure the ML backend is running.", 500);
  }
}
