"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "../stage.module.css";

type Labels = {
  title: string;
  checking: string;
  denied: string;
  notConfigured: string;
  writeFailed: string;
  live: string;
  locked: string;
  goLive: string;
  lock: string;
  preview: string;
};

type Action = "auth" | "live" | "lock";
type Status = "checking" | "ready" | "denied" | "notConfigured";

export function PresenterPanel({ labels }: { labels: Labels }) {
  const key = useRef("");
  const [status, setStatus] = useState<Status>("checking");
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [writeFailed, setWriteFailed] = useState(false);

  const send = useCallback(async (action: Action) => {
    setBusy(true);
    setWriteFailed(false);
    try {
      const res = await fetch("/api/presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Without a key the server falls back to the presenter cookie.
        body: JSON.stringify({ action, key: key.current || undefined }),
      });
      const data: { live?: boolean } = await res.json().catch(() => ({}));

      if (res.status === 401) {
        setStatus("denied");
      } else if (res.status === 503) {
        setStatus("notConfigured");
      } else if (res.ok || res.status === 502) {
        setStatus("ready");
        setLive(data.live === true);
        setWriteFailed(!res.ok);
      } else {
        setWriteFailed(true);
      }
    } catch {
      setWriteFailed(true);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const fromHash = decodeURIComponent(window.location.hash.slice(1));
    const auto = new URLSearchParams(window.location.search).get("auto") === "live";
    if (fromHash) {
      key.current = fromHash;
      // Take the secret (and the auto flag, so a reload cannot fire it again)
      // out of the address bar and this history entry.
      window.history.replaceState(null, "", window.location.pathname);
    }
    send(auto && fromHash ? "live" : "auth");
  }, [send]);

  return (
    <div className={styles.slide}>
      <p className={styles.label}>{labels.title}</p>
      <h1 className={styles.title} aria-live="polite">
        {status === "checking" && labels.checking}
        {status === "denied" && labels.denied}
        {status === "notConfigured" && labels.notConfigured}
        {status === "ready" && (live ? labels.live : labels.locked)}
      </h1>
      {writeFailed && (
        <p className={styles.alert} role="alert">
          {labels.writeFailed}
        </p>
      )}

      {status === "ready" && (
        <div className={styles.actions}>
          {live ? (
            <button
              type="button"
              className={styles.button}
              disabled={busy}
              onClick={() => send("lock")}
            >
              {labels.lock}
            </button>
          ) : (
            <button
              type="button"
              className={styles.button}
              disabled={busy}
              onClick={() => send("live")}
            >
              {labels.goLive}
            </button>
          )}
          <a className={`${styles.button} ${styles.secondary}`} href="/quiz">
            {labels.preview}
          </a>
        </div>
      )}
    </div>
  );
}
