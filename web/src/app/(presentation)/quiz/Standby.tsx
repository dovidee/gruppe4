import { getDictionary } from "@/i18n/server";
import { LoadingPitch } from "../LoadingPitch";
import styles from "../stage.module.css";
import { StandbyPoller } from "./StandbyPoller";

// Shown in place of the quiz while it is hidden.
export async function Standby() {
  const { t } = await getDictionary();

  return (
    <>
      <div className={`${styles.slide} ${styles.slideWithPitch}`}>
        <p className={styles.label}>{t.quizTitle}</p>
        <h1 className={styles.title}>{t.standbyHeading}</h1>
        <p className={styles.body}>{t.standbyLede}</p>
      </div>
      <LoadingPitch />
      <StandbyPoller />
    </>
  );
}
