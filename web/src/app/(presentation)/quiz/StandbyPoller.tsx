"use client";

import { useEffect } from "react";

const POLL_MS = 4000;

// Asks the server whether the quiz has opened and loads it when it has, so the
// audience can scan the code early and get in without touching their phones.
export function StandbyPoller() {
  useEffect(() => {
    let stopped = false;

    async function check() {
      // A backgrounded tab does not need to spend requests.
      if (stopped || document.hidden) {
        return;
      }
      try {
        const res = await fetch("/api/presentation", { cache: "no-store" });
        const data: { live?: boolean } = await res.json();
        if (data.live === true && !stopped) {
          window.location.replace("/quiz");
        }
      } catch {
        // Offline or a blip: the next tick tries again.
      }
    }

    const timer = window.setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  return null;
}
