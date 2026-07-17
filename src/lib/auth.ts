import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "flourish-dev-secret-change-in-production";
const SALT_ROUNDS = 10;

export interface UserPayload {
  id: string;
  email: string;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

export function getAuthUser(request: Request): UserPayload | null {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/flourish_token=([^;]+)/);
  if (!match) return null;
  return verifyToken(match[1]);
}

export function setAuthCookie(token: string): string {
  return `flourish_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`;
}

export function clearAuthCookie(): string {
  return "flourish_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}