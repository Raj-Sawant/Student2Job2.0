import { NextRequest } from "next/server";
import { verify } from "jsonwebtoken";
import { errorResponse, successResponse } from "@/lib/security-headers";
import { getAdminDb } from "@/lib/firebase-admin";
import type { QueryDocumentSnapshot } from "firebase-admin/firestore";

function verifyAdminToken(req: NextRequest): boolean {
  try {
    const token = req.cookies.get("admin_token")?.value;
    if (!token) return false;
    const secret = process.env.JWT_SECRET!;
    const payload = verify(token, secret) as { role: string };
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  if (!verifyAdminToken(req)) {
    return errorResponse("Unauthorized. Admin access required.", 401);
  }

  try {
    const db = getAdminDb();
    const snapshot = await db.collection("students").orderBy("createdAt", "desc").limit(100).get();
    const students = snapshot.docs.map((doc: QueryDocumentSnapshot) => {
      const data = doc.data();
      // Field-level filtering — NEVER return sensitive fields
      return {
        uid: doc.id,
        name: data.name,
        email: data.email,
        department: data.department,
        createdAt: data.createdAt,
      };
    });
    return successResponse({ students });
  } catch (err) {
    console.error("[admin/students] Error:", err);
    return errorResponse("Failed to fetch students.", 500);
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyAdminToken(req)) {
    return errorResponse("Unauthorized. Admin access required.", 401);
  }

  try {
    const body = await req.json();
    const uid = String(body.uid ?? "").trim();
    if (!uid) return errorResponse("User ID is required.", 400);

    const db = getAdminDb();
    await db.collection("students").doc(uid).delete();
    return successResponse({ message: "Student deleted." });
  } catch (err) {
    console.error("[admin/students] Delete error:", err);
    return errorResponse("Failed to delete student.", 500);
  }
}
