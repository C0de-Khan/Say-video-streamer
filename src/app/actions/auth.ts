"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AuthState =
  | { error: string }
  | { success: true }
  | undefined;

// ─── Session helpers ──────────────────────────────────────────────────────────

const SESSION_COOKIE = "ss_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  isGuest: boolean;
}

/** Write a plain-JSON session cookie (no encryption – dev/mock only). */
async function writeSession(payload: SessionPayload) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    // secure: true in production
  });
}

/** Read & parse the session cookie. Returns null if absent or invalid. */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionPayload;
  } catch {
    return null;
  }
}

/** Delete the session cookie (logout). */
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

// ─── Server Actions ───────────────────────────────────────────────────────────

/** Credential login – checks against the mock-users.json database. */
export async function loginWithCredentials(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Vui lòng nhập email và mật khẩu." };
  }

  // Dynamically import so the file is only read on the server
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const users = require("@/data/mock-users.json") as Array<{
    id: string;
    email: string;
    password: string;
    name: string;
    role: string;
  }>;

  const user = users.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );

  if (!user) {
    return { error: "Email hoặc mật khẩu không đúng." };
  }

  await writeSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isGuest: false,
  });

  redirect("/");
}

/** Guest login – creates an anonymous session. */
export async function loginAsGuest(): Promise<void> {
  await writeSession({
    userId: "guest",
    email: "",
    name: "Khách",
    role: "guest",
    isGuest: true,
  });
  redirect("/");
}

/** Logout – clears session and redirects to login. */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
