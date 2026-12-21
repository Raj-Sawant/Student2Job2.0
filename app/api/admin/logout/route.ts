import { successResponse } from "@/lib/security-headers";

export async function POST() {
  const res = successResponse({ message: "Logged out" });
  res.cookies.set("admin_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  return res;
}
