import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { get } from "@vercel/global-config";

// Server-only. Imported by src/proxy.ts, the quiz page and /api/presentation;
// never import it from a "use client" file.

export const QUIZ_PATH = "/quiz";
export const STANDBY_PATH = "/quiz/standby";
export const PRESENTER_COOKIE = "presenter";
export const PRESENTER_COOKIE_MAX_AGE = 60 * 60 * 12;

// The Global Config item that holds the switch.
const LIVE_KEY = "quizLive";
// Short secrets are guessable over the network, so they count as "not set".
const MIN_SECRET_LENGTH = 32;

function secret(): string | null {
  const value = process.env.PRESENTATION_SECRET;
  return value && value.length >= MIN_SECRET_LENGTH ? value : null;
}

export function isConfigured() {
  return secret() !== null;
}

// Hashing first gives both sides the same length, which timingSafeEqual needs,
// and keeps the comparison constant-time whatever the caller sends.
function safeEqual(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function keyMatches(candidate: unknown) {
  const expected = secret();
  return expected !== null && typeof candidate === "string" && safeEqual(candidate, expected);
}

// The cookie carries an HMAC of the secret rather than a flag, so it cannot be
// forged without the secret, and rotating the secret signs every presenter out.
export function presenterToken() {
  const key = secret();
  return key === null
    ? null
    : createHmac("sha256", key).update("presenter-cookie-v1").digest("hex");
}

export function isPresenter(cookieValue: string | undefined) {
  const expected = presenterToken();
  return expected !== null && cookieValue !== undefined && safeEqual(cookieValue, expected);
}

// Vercel renamed Edge Config to Global Config. Stores connected since then
// arrive as GLOBAL_CONFIG; older ones are still EDGE_CONFIG. The SDK's `get`
// looks in the same two places, in the same order.
function connectionString() {
  return process.env.GLOBAL_CONFIG || process.env.EDGE_CONFIG;
}

// Fails closed: no Global Config, a read error or anything other than `true`
// all mean the quiz stays hidden.
export async function isLive() {
  if (!connectionString()) {
    return false;
  }
  try {
    return (await get<boolean>(LIVE_KEY)) === true;
  } catch (err) {
    console.error("Presentation gate: Global Config read failed:", err);
    return false;
  }
}

export async function canViewQuiz(presenterCookie: string | undefined) {
  // `next dev` only: the quiz is open, so working on it needs no secret and no
  // sign-in. A build (Vercel, `next start`) always runs as "production" and
  // never takes this path.
  if (process.env.NODE_ENV === "development") {
    return true;
  }
  return isPresenter(presenterCookie) || (await isLive());
}

export function isGatedPath(pathname: string) {
  if (pathname === STANDBY_PATH) {
    return false;
  }
  return pathname === QUIZ_PATH || pathname.startsWith(`${QUIZ_PATH}/`);
}

// Global Config can only be written through the Vercel REST API. The store id
// is taken from the connection string Vercel injects.
export async function setLive(live: boolean) {
  const connection = connectionString();
  const token = process.env.VERCEL_API_TOKEN;
  if (!connection || !token) {
    const missing = [!connection && "GLOBAL_CONFIG", !token && "VERCEL_API_TOKEN"].filter(Boolean);
    console.error(`Presentation gate: missing ${missing.join(" and ")}`);
    return false;
  }

  try {
    const storeId = new URL(connection).pathname.split("/").filter(Boolean)[0];
    const endpoint = new URL(`https://api.vercel.com/v1/global-config/${storeId}/items`);
    if (process.env.VERCEL_TEAM_ID) {
      endpoint.searchParams.set("teamId", process.env.VERCEL_TEAM_ID);
    }

    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ operation: "upsert", key: LIVE_KEY, value: live }] }),
      cache: "no-store",
    });
    if (!res.ok) {
      // Status only: the response body can echo request details.
      console.error(`Presentation gate: Global Config write answered ${res.status}`);
    }
    return res.ok;
  } catch (err) {
    console.error("Presentation gate: Global Config write failed:", err);
    return false;
  }
}
