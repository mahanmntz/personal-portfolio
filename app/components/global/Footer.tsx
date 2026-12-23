import Link from "next/link";
import UnmountStudio from "./Unmount";
import styles from "./Footer.module.css";
import { SiNextdotjs, SiReact, SiSanity } from "react-icons/si";

const colophon = [
  { title: "Next.js", href: "https://nextjs.org", Icon: SiNextdotjs },
  { title: "React", href: "https://react.dev", Icon: SiReact },
  { title: "Sanity", href: "https://sanity.io", Icon: SiSanity },
];

export default function Footer() {
  return (
    <UnmountStudio>
      <footer className={styles.footer}>
        <div className={styles.inner}>
          <Link href="/" prefetch={false} className={styles.brand}>
            <span className={styles.mark} aria-hidden="true" />
            <span>Mahan Montazeri</span>
          </Link>
          <div className={styles.colophon}>
            <span>Built with</span>
            {colophon.map(({ title, href, Icon }) => (
              <a key={href} href={href} title={title} aria-label={title} target="_blank" rel="noopener noreferrer"><Icon aria-hidden="true" /></a>
            ))}
          </div>
        </div>
      </footer>
    </UnmountStudio>
  );
}
