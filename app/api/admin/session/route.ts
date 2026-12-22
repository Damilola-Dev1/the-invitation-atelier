import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
} from "@/server/auth/admin-session";
import { getAdminAuth, isAdminEmail } from "@/server/firebase/admin";

/**
 * Create the administrator session cookie from a fresh Firebase ID
 * token. The token and the admin allowlist are both verified here;
 * a signed-in non-admin gets no cookie.
 */
export async function POST(request: Request) {
  // Same-origin check: this endpoint sets a privileged cookie.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  let idToken: unknown;
  try {
    ({ idToken } = (await request.json()) as { idToken?: unknown });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof idToken !== "string" || idToken.length === 0) {
    return NextResponse.json({ error: "Missing sign-in token." }, { status: 400 });
  }

  try {
    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(idToken, true);

    // Require a fresh sign-in, not an old token being replayed.
    const authAgeSeconds = Date.now() / 1000 - decoded.auth_time;
    if (authAgeSeconds > 5 * 60) {
      return NextResponse.json(
        { error: "Please sign in again." },
        { status: 401 },
      );
    }

    if (!decoded.email || !isAdminEmail(decoded.email)) {
      return NextResponse.json(
        { error: "This account is not an administrator." },
        { status: 403 },
      );
    }

    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: ADMIN_SESSION_MAX_AGE_SECONDS * 1000,
    });

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Sign-in could not be verified. Please try again." },
      { status: 401 },
    );
  }
}

/** Sign out: clear the session cookie. */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}