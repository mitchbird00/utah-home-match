import { createHash, randomBytes } from "node:crypto";

export function createInviteToken() { return randomBytes(32).toString("base64url"); }
export function hashToken(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function safeExternalUrl(value: string) { try { const u = new URL(value); return u.protocol === "https:" ? u.toString() : null; } catch { return null; } }
