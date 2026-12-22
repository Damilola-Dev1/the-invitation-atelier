import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminAuth, isAdminEmail } from "@/server/firebase/admin";

/**
 * Administrator session (Slice 7). The browser signs in with Firebase
 * Auth, the server verifies the ID token and the admin allowlist, and
 * only then issues an httpOnly session cookie. Every admin page and
 * action re-verifies the cookie on the server — hidden UI is never
 * the authorization.
 */
export const ADMIN_SESSION_COOKIE = "atelier-admin-session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 5 * 24 * 60 * 60; // 5 days

export type AdminSession = {
  uid: string;
  email: string;
};

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie,
      true, // check revoked
    );
    if (!decoded.email || !isAdminEmail(decoded.email)) {
      return null;
    }
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
}

/** For admin pages: send unauthenticated visitors to sign in. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}