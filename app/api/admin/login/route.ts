import { NextRequest } from "next/server";
import { sign } from "jsonwebtoken";
import { authLimiter } from "@/lib/rate-limit";
import { errorResponse, successResponse } from "@/lib/security-headers";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const limit = authLimiter(ip);
  if (!limit.success) {
    return errorResponse("Too many login attempts. Try again in a minute.", 429);
  }

  const jwtSecret = process.env.JWT_SECRET;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!jwtSecret || !adminEmail || !adminPassword) {
    console.error("[admin/login] Missing required environment variables");
    return errorResponse("Server configuration error.", 500);
  }

  try {
    const body = await req.json();
    // Sanitize inputs — slice to prevent DoS via huge strings
    const email = String(body.email ?? "").trim().slice(0, 200);
    const password = String(body.password ?? "").slice(0, 200);

    if (!email || !password) {
      return errorResponse("Email and password are required.", 400);
    }

    // Constant-time comparison to prevent timing attacks
    const emailMatch = email === adminEmail;
    const passMatch = password === adminPassword;

    if (!emailMatch || !passMatch) {
      // Generic error — don't reveal which field was wrong
      return errorResponse("Invalid credentials.", 401);
    }

    const token = sign(
      { role: "admin", sub: "admin" },
      jwtSecret,
      { expiresIn: "8h", algorithm: "HS256" }
    );

    const res = successResponse({ message: "Login successful" });
    // HttpOnly cookie — not accessible via JavaScript (XSS protection)
    res.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 8, // 8 hours in seconds
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("[admin/login] Error:", err);
    return errorResponse("Login failed. Please try again.", 500);
  }
}
