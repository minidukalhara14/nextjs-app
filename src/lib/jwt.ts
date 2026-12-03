import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthTokenPayload extends JwtPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env or .env.local");
  }
  return secret;
}

// Login වුණාම JWT token එක හදන්න
export function signAuthToken(payload: {
  userId: string;
  email: string;
  isAdmin: boolean;
}): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

// Protected routes වලදී JWT token එක verify කරන්න
export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (typeof decoded === "object" && decoded !== null) {
      return decoded as AuthTokenPayload;
    }
    return null;
  } catch {
    return null;
  }
}