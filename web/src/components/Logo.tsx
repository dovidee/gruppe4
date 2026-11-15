import Image from "next/image";
import styles from "./Logo.module.css";

// The resonansIT wordmark, from the brand PNGs in resonansIT/. Both versions
// are rendered and the stylesheet shows the one that matches the theme, so the
// logo follows a theme change without reloading.
export function Logo({ className }: { className?: string }) {
  return (
    <span className={className ? `${styles.logo} ${className}` : styles.logo} aria-hidden="true">
      <Image
        className={styles.light}
        src="/resonansit-logo.png"
        width={1701}
        height={459}
        sizes="168px"
        loading="eager"
        alt=""
      />
      <Image
        className={styles.dark}
        src="/resonansit-logo-dark.png"
        width={1701}
        height={459}
        sizes="168px"
        loading="eager"
        alt=""
      />
    </span>
  );
}
