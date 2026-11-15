import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getDictionary } from "@/i18n/server";
import { presentation } from "@/presentation/content";
import { canViewQuiz, PRESENTER_COOKIE } from "@/presentation/gate";
import { Presentation } from "./deck/Presentation";
import { Standby } from "./Standby";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.quizTitle, robots: { index: false, follow: false } };
}

export default async function QuizPage() {
  // src/proxy.ts already gates this route. Checking again here means the quiz
  // stays hidden even if a request reaches the page without passing the proxy.
  // Every page added under /quiz needs the same check.
  if (!(await canViewQuiz((await cookies()).get(PRESENTER_COOKIE)?.value))) {
    return <Standby />;
  }

  // The content is read here, on the server, and handed down as props. Keep it
  // that way: text written straight into a "use client" file ships in a public
  // JS chunk whether or not the gate is open.
  return <Presentation content={presentation} />;
}
