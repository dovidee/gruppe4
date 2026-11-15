import { getDictionary } from "@/i18n/server";
import styles from "./stage.module.css";

// The quiz and presenter pages share the IK Start deck's look and none of the
// site's header or footer.
export default async function PresentationLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t } = await getDictionary();

  return (
    <main className={styles.stage}>
      <p className={styles.deck}>{t.presentationDeck}</p>
      {children}
    </main>
  );
}
