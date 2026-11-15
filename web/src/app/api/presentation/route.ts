import { type NextRequest, NextResponse } from "next/server";
import {
  isConfigured,
  isLive,
  isPresenter,
  keyMatches,
  PRESENTER_COOKIE,
  PRESENTER_COOKIE_MAX_AGE,
  presenterToken,
  setLive,
} from "@/presentation/gate";

const NO_STORE = { "Cache-Control": "private, no-store" };
const MAX_BODY_BYTES = 1024;

type Action = "auth" | "live" | "lock";
const ACTIONS: readonly string[] = ["auth", "live", "lock"];

// Public: the standby screen polls this. It only says whether the quiz is open.
export async function GET() {
  return NextResponse.json({ live: await isLive() }, { headers: NO_STORE });
}

// A cookie-authorized request must come from our own pages. The cookie is
// SameSite=Lax, which already keeps it off cross-site POSTs; this is the second lock.
function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) {
    return false;
  }
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

// Presenter control. Authorized by the secret in the JSON body (never the URL,
// so it stays out of access logs) or by an existing presenter cookie.
export async function POST(req: NextRequest) {
  if (!isConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503, headers: NO_STORE });
  }
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }

  let key: unknown;
  let action: unknown;
  try {
    ({ key, action } = await req.json());
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }
  if (typeof action !== "string" || !ACTIONS.includes(action)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }

  const authorized =
    keyMatches(key) || (isSameOrigin(req) && isPresenter(req.cookies.get(PRESENTER_COOKIE)?.value));
  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  let live: boolean;
  let failed = false;
  if ((action as Action) === "auth") {
    live = await isLive();
  } else {
    const wanted = action === "live";
    failed = !(await setLive(wanted));
    live = failed ? await isLive() : wanted;
  }

  const res = NextResponse.json(failed ? { error: "write_failed", live } : { live }, {
    status: failed ? 502 : 200,
    headers: NO_STORE,
  });
  // Set even when the write failed: the caller proved who they are, and the
  // cookie is what lets them preview the quiz and retry.
  res.cookies.set(PRESENTER_COOKIE, presenterToken() ?? "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PRESENTER_COOKIE_MAX_AGE,
  });
  return res;
}
