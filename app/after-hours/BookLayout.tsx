import type { ReactNode } from "react";
import styles from "./media.module.css";

export default function BookLayout({ children, hasSamples }: { children: ReactNode; hasSamples: boolean }) {
  return <>
    {hasSamples && <p className={styles.sampleNote}>Sample collection</p>}
    <ul className={`${styles.grid} ${styles.bookWall}`}>{children}</ul>
  </>;
}
