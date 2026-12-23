"use client";

import { useState, type ReactNode } from "react";
import styles from "./media.module.css";

export default function BookLayout({ children }: { children: ReactNode }) {
  const [scatter, setScatter] = useState(false);
  return <>
    <div className={styles.bookToolbar}>
      <span>THE READING ROOM</span>
      <div role="group" aria-label="Bookshelf layout">
        <button type="button" aria-pressed={!scatter} onClick={() => setScatter(false)}>Tidy</button>
        <button type="button" aria-pressed={scatter} onClick={() => setScatter(true)}>Scatter</button>
      </div>
    </div>
    <ul className={`${styles.grid} ${scatter ? styles.bookScatter : styles.bookTidy}`}>{children}</ul>
  </>;
}
