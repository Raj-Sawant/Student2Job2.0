import { NextRequest } from "next/server";
import { apiLimiter } from "@/lib/rate-limit";
import { errorResponse, successResponse } from "@/lib/security-headers";

const ML_BACKEND = process.env.ML_BACKEND_URL ?? "http://localhost:8000";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!apiLimiter(ip).success) return errorResponse("Too many requests.", 429);

  try {
    const body   = await req.json();
    const cgpa   = parseFloat(body.cgpa ?? "0");
    const skills = String(body.skills ?? "").trim().slice(0, 500);

    if (!skills || isNaN(cgpa)) return errorResponse("Provide CGPA and skills.", 400);
    if (cgpa < 0 || cgpa > 10)  return errorResponse("CGPA must be 0–10.", 400);

    const mlRes = await fetch(`${ML_BACKEND}/api/eligibility`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cgpa, skills }),
    });

    if (!mlRes.ok) {
      const err = await mlRes.json().catch(() => ({}));
      return errorResponse((err as {detail?: string}).detail ?? "Check failed.", mlRes.status);
    }

    return successResponse(await mlRes.json());
  } catch (err) {
    console.error("[eligibility]", err);
    return errorResponse("Eligibility check failed. Ensure the ML backend is running.", 500);
  }
}
