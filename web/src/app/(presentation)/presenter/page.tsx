import type { Metadata } from "next";
import { getDictionary } from "@/i18n/server";
import { PresenterPanel } from "./PresenterPanel";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.presenterTitle, robots: { index: false, follow: false } };
}

// The page itself holds nothing secret. The presenter QR code points here with
// the secret in the URL fragment (/presenter#<secret>), which browsers never
// send to a server, so it stays out of access logs and referrers.
export default async function PresenterPage() {
  const { t } = await getDictionary();

  return (
    <PresenterPanel
      labels={{
        title: t.presenterTitle,
        checking: t.presenterChecking,
        denied: t.presenterDenied,
        notConfigured: t.presenterNotConfigured,
        writeFailed: t.presenterWriteFailed,
        live: t.presenterLive,
        locked: t.presenterLocked,
        goLive: t.presenterGoLive,
        lock: t.presenterLock,
        preview: t.presenterPreview,
      }}
    />
  );
}
