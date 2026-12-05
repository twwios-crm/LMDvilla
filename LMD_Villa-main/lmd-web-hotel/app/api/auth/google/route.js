// Starts the back end's Passport Google OAuth flow on the back end's own origin.
// Going through the browser redirect (instead of /auth-api) keeps the OAuth
// session cookie on the domain Google redirects back to.
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export function GET(request) {
  const backend = (process.env.BACKEND_URL || '').replace(/\/$/, '');
  if (!backend) {
    return NextResponse.redirect(new URL('/signin?error=google-unavailable', request.url));
  }
  // The back end sends the guest back to this site (checked against its allowlist: FRONTEND_URL,
  // LMD_WEB_BASE_URL, OAUTH_ALLOWED_ORIGINS), so the same back end serves every LMD website.
  const site = process.env.NEXT_PUBLIC_SITE_ORIGIN || request.nextUrl.origin;
  return NextResponse.redirect(`${backend}/lmd/api/v1/auth/customer/sign-in-google?return=${encodeURIComponent(site)}`);
}
