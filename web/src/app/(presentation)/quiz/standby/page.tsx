import type { Metadata } from "next";
import { getDictionary } from "@/i18n/server";
import { Standby } from "../Standby";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.quizTitle, robots: { index: false, follow: false } };
}

// src/proxy.ts rewrites /quiz here while the quiz is hidden.
export default function StandbyPage() {
  return <Standby />;
}
