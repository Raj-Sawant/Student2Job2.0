import { NextRequest } from "next/server";
import { apiLimiter } from "@/lib/rate-limit";
import { errorResponse, successResponse } from "@/lib/security-headers";

const ML_BACKEND = process.env.ML_BACKEND_URL ?? "http://localhost:8000";
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!apiLimiter(ip).success) return errorResponse("Too many requests.", 429);

  try {
    const formData = await req.formData();
    const file = formData.get("resume");
    if (!file || !(file instanceof Blob)) return errorResponse("No file provided.", 400);
    if (file.size > MAX_BYTES) return errorResponse("File too large. Max 5MB.", 413);

    const fileName = (file as File).name ?? "";
    if (!fileName.toLowerCase().endsWith(".pdf")) return errorResponse("Only PDF files accepted.", 415);

    // Forward to Python ML backend
    const fd = new FormData();
    fd.append("resume", file, fileName);

    const mlRes = await fetch(`${ML_BACKEND}/api/analyze-resume`, {
      method: "POST",
      body: fd,
    });

    if (!mlRes.ok) {
      const err = await mlRes.json().catch(() => ({}));
      return errorResponse((err as {detail?: string}).detail ?? "ML analysis failed.", mlRes.status);
    }

    const data = await mlRes.json();
    return successResponse(data);
  } catch (err) {
    console.error("[analyze-resume]", err);
    return errorResponse("Analysis failed. Ensure the ML backend is running.", 500);
  }
}
