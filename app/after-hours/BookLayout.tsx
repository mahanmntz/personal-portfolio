import type { ReactNode } from "react";
import styles from "./media.module.css";

export default function BookLayout({ children, hasSamples }: { children: ReactNode; hasSamples: boolean }) {
  return <>
    <div className={styles.bookToolbar}>
      <span>THE READING ROOM</span>
      <span>{hasSamples ? "Curated sample shelf" : "The complete collection"}</span>
    </div>
    <ul className={`${styles.grid} ${styles.bookWall}`}>{children}</ul>
  </>;
}
