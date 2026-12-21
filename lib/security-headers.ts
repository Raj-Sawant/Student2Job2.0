import { NextResponse } from "next/server";

// Apply security headers to every API response
export function withSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent MIME sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");
  // Prevent clickjacking
  response.headers.set("X-Frame-Options", "DENY");
  // Referrer policy
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // HSTS (1 year)
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  // Permissions policy
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  // Remove server fingerprint
  response.headers.delete("X-Powered-By");
  return response;
}

export function errorResponse(message: string, status: number, correlationId?: string): NextResponse {
  // Never expose stack traces or internal details in error responses
  const id = correlationId || Math.random().toString(36).slice(2, 10);
  const res = NextResponse.json(
    { error: message, correlationId: id },
    { status }
  );
  return withSecurityHeaders(res);
}

export function successResponse(data: unknown, status = 200): NextResponse {
  const res = NextResponse.json(data, { status });
  return withSecurityHeaders(res);
}
