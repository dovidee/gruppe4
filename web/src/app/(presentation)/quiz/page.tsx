import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getDictionary } from "@/i18n/server";
import { canViewQuiz, PRESENTER_COOKIE } from "@/presentation/gate";
import styles from "../stage.module.css";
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

  const { t } = await getDictionary();

  // Placeholder until the quiz is built. Keep questions and answers in server
  // components or server-fetched data: anything hardcoded in a "use client"
  // file ships in a public JS chunk whether or not the gate is open.
  return (
    <div className={styles.slide}>
      <p className={styles.label}>{t.quizTitle}</p>
      <h1 className={styles.title}>{t.quizPlaceholder}</h1>
    </div>
  );
}
