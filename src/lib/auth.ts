import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getUserForSession } from "./store";
import type { User } from "./types";

export const SESSION_COOKIE = "faro_session";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  return getUserForSession(cookieStore.get(SESSION_COOKIE)?.value);
}

export function loginPath(nextPath: string): string {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}

export function safeNextPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/tareas";
  return value;
}

export async function requireUser(nextPath: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(loginPath(nextPath));
  return user;
}
