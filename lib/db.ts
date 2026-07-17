import { randomUUID } from "node:crypto";

/**
 * Execute a SQL statement against the team-db (Turso/SQLite).
 * team-db accepts one statement per call, passed as a single quoted argument.
 * We use Bun.spawnSync to invoke it.
 */
export function dbQuery<T = any>(sql: string): T[] {
  const proc = Bun.spawnSync(["team-db", sql], {
    env: { ...process.env },
  });
  if (proc.exitCode !== 0) {
    const stderr = proc.stderr.toString().trim();
    throw new Error(stderr || `Database error (exit ${proc.exitCode})`);
  }
  const stdout = proc.stdout.toString().trim();
  if (!stdout) return [];
  return JSON.parse(stdout) as T[];
}

/**
 * Escape a string value for use in a SQLite SQL statement.
 * This is necessary because team-db doesn't support parameterized queries.
 */
export function esc(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return String(val);
  return `'${val.replace(/'/g, "''")}'`;
}

/**
 * Generate a UUID.
 */
export function uid(): string {
  return randomUUID();
}

/**
 * Get current timestamp in ISO format.
 */
export function now(): string {
  return new Date().toISOString();
}