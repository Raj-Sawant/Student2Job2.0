import { NextRequest } from "next/server";
import { apiLimiter } from "@/lib/rate-limit";
import { errorResponse, successResponse } from "@/lib/security-headers";

const ML_BACKEND = process.env.ML_BACKEND_URL ?? "http://localhost:8000";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!apiLimiter(ip).success) return errorResponse("Too many requests.", 429);

  try {
    const body = await req.json();
    const question = String(body.question ?? "").trim().slice(0, 500);
    const answer   = String(body.answer   ?? "").trim().slice(0, 2000);
    if (!answer) return errorResponse("Answer cannot be empty.", 400);

    const mlRes = await fetch(`${ML_BACKEND}/api/mock-interview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer }),
    });

    if (!mlRes.ok) {
      const err = await mlRes.json().catch(() => ({}));
      return errorResponse((err as {detail?: string}).detail ?? "ML inference failed.", mlRes.status);
    }

    return successResponse(await mlRes.json());
  } catch (err) {
    console.error("[mock-interview]", err);
    return errorResponse("Interview analysis failed. Ensure the ML backend is running.", 500);
  }
}
