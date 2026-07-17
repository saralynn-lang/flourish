import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import { hashPassword, verifyPassword, signToken, verifyToken, setAuthCookie, clearAuthCookie } from "~/lib/auth";
import { dbQuery, esc, uid, now } from "~/lib/db";

export interface UserResult {
  id: string;
  email: string;
  name: string;
}

export interface AuthResult {
  user: UserResult | null;
  token?: string;
  error?: string;
}

export const signup = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const { email, password, name } = data as Record<string, string>;
    if (!email || !password || !name) throw new Error("Email, password, and name are required");
    if (password.length < 8) throw new Error("Password must be at least 8 characters");
    return { email: email.toLowerCase().trim(), password, name: name.trim() };
  })
  .handler(async ({ data }): Promise<AuthResult> => {
    const { email, password, name } = data;

    const existing = dbQuery<{ id: string }>(`SELECT id FROM users WHERE email = ${esc(email)}`);
    if (existing.length > 0) {
      setResponseStatus(409);
      return { user: null, error: "Email already registered" };
    }

    const id = uid();
    const timestamp = now();
    const passwordHash = await hashPassword(password);

    dbQuery(
      `INSERT INTO users (id, email, name, password_hash, created_at, updated_at) VALUES (${esc(id)}, ${esc(email)}, ${esc(name)}, ${esc(passwordHash)}, ${esc(timestamp)}, ${esc(timestamp)})`
    );

    dbQuery(
      `INSERT INTO profiles (user_id, goals, user_values, personality_traits, onboarding_completed) VALUES (${esc(id)}, '', '', '', 0)`
    );

    const token = signToken({ id, email, name });
    setResponseHeader("Set-Cookie", setAuthCookie(token));
    return { user: { id, email, name }, token };
  });

export const login = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const { email, password } = data as Record<string, string>;
    if (!email || !password) throw new Error("Email and password are required");
    return { email: email.toLowerCase().trim(), password };
  })
  .handler(async ({ data }): Promise<AuthResult> => {
    const { email, password } = data;

    const users = dbQuery<{ id: string; email: string; name: string; password_hash: string }>(
      `SELECT id, email, name, password_hash FROM users WHERE email = ${esc(email)}`
    );

    if (users.length === 0) {
      setResponseStatus(401);
      return { user: null, error: "Invalid email or password" };
    }

    const user = users[0];
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      setResponseStatus(401);
      return { user: null, error: "Invalid email or password" };
    }

    const token = signToken({ id: user.id, email: user.email, name: user.name });
    setResponseHeader("Set-Cookie", setAuthCookie(token));
    return { user: { id: user.id, email: user.email, name: user.name }, token };
  });

export const logout = createServerFn({ method: "POST" }).handler(async (): Promise<{ success: boolean }> => {
  setResponseHeader("Set-Cookie", clearAuthCookie());
  return { success: true };
});

export const getMe = createServerFn({ method: "GET" })
  .handler(async (): Promise<AuthResult> => {
    // In TanStack Start, server functions receive the request context
    // We check the cookie header for the auth token
    // For now, this is a placeholder - the client stores the token
    return { user: null };
  });