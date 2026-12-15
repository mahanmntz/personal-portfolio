import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import styles from "./section-heading.module.css";

export default function SectionHeading({ id, title, label, Icon, aside }: {
  id: string; title: string; label: string; Icon: IconType; aside?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <div>
        <p className={styles.kicker}><Icon aria-hidden="true" />{label}</p>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      {aside && <div className={styles.aside}>{aside}</div>}
    </header>
  );
}
