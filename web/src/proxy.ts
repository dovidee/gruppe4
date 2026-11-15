import { canViewQuiz, isGatedPath, PRESENTER_COOKIE, STANDBY_PATH } from "@/presentation/gate";
import { type NextRequest, NextResponse } from "next/server";

// Sets a per-request Content-Security-Policy with a fresh nonce. Next.js reads the
// nonce from the request's CSP header and attaches it to its own scripts.
// Also keeps /quiz hidden behind the standby screen until the presenter opens it.
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  // Inline style attributes (next/image, component styles) need 'unsafe-inline'
  // for styles; scripts stay nonce-only. Video, captions and posters load
  // directly from the Sanity CDN, everything else is same-origin.
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://cdn.sanity.io",
    "media-src 'self' https://cdn.sanity.io",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", csp);

  const locked =
    isGatedPath(request.nextUrl.pathname) &&
    !(await canViewQuiz(request.cookies.get(PRESENTER_COOKIE)?.value));

  // A rewrite keeps the visitor on /quiz, so the standby screen only has to
  // reload once the quiz opens.
  const response = locked
    ? NextResponse.rewrite(new URL(STANDBY_PATH, request.url), {
        request: { headers: requestHeaders },
      })
    : NextResponse.next({ request: { headers: requestHeaders } });
  if (locked) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
    // No prefetch exemption here: otherwise sending a prefetch header would be
    // enough to walk past the gate.
    "/quiz/:path*",
  ],
};
