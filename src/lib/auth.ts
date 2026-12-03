import { NextRequest, NextResponse } from "next/server";
import { verifyAuthToken, AuthTokenPayload } from "@/lib/jwt";

// Authentication: Request එකේ valid Bearer token එකක් තියෙනවද කියලා බලනවා
export function authenticateRequest(
  req: NextRequest
): { user: AuthTokenPayload } | { error: NextResponse } {
  const authHeader = req.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      error: NextResponse.json(
        { success: false, message: "Unauthorized: Missing or invalid token" },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyAuthToken(token);

  if (!decoded) {
    return {
      error: NextResponse.json(
        { success: false, message: "Unauthorized: Token is invalid or expired" },
        { status: 401 }
      ),
    };
  }

  return { user: decoded };
}

// Authorization: Authenticated user ට admin permission තියෙනවද කියලා බලනවා
export function requireAdmin(user: AuthTokenPayload): NextResponse | null {
  if (!user.isAdmin) {
    return NextResponse.json(
      { success: false, message: "Forbidden: Admin access required" },
      { status: 403 }
    );
  }
  return null;
}