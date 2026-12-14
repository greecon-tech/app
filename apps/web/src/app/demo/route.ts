import { NextRequest, NextResponse } from "next/server";
import { SESSION_TOKEN_COOKIE, SESSION_USER_COOKIE, SessionUser } from "../../lib/session";
import { visitorHeaders } from "../../lib/visitor";

const API_BASE_URL = process.env.GREECON_API_URL ?? "http://localhost:4000";

// The address a visitor can scan or click to look around, with no account: it opens the published view-only demo account (a "viewer": it can look, not change; simulated data, one shared
// login that holds nothing real; see docs/launch/04-sales-kit.md) for them. The demo banner on every page says the numbers are simulated.
// The login is read from the server's own environment, so it can be changed or switched off (set GREECON_DEMO_ENABLED=0) without a release.
export async function GET(request: NextRequest): Promise<NextResponse> {
  // Behind the host's proxy the request's own address is the server's internal one (localhost), so the public address is read from the
  // headers the proxy adds; with none (a laptop) the request's own address is right.
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "https";
  const origin = host ? `${proto}://${host}` : request.nextUrl.origin;
  const back = (path: string) => NextResponse.redirect(new URL(path, origin));
  if (process.env.GREECON_DEMO_ENABLED === "0") return back("/login");
  const email = process.env.GREECON_DEMO_EMAIL ?? "demo-viewer@greecon.earth";
  const password = process.env.GREECON_DEMO_PASSWORD ?? "demo123";
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(await visitorHeaders()) },
      body: JSON.stringify({ email, password }),
      cache: "no-store"
    });
    if (!response.ok) return back("/login");
    const { token, user } = (await response.json()) as { token: string; user: SessionUser };
    const out = back("/");
    const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 2 };
    out.cookies.set(SESSION_TOKEN_COOKIE, token, options);
    out.cookies.set(SESSION_USER_COOKIE, JSON.stringify(user), options);
    return out;
  } catch {
    return back("/login");
  }
}
