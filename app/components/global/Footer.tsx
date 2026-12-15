import Link from "next/link";
import { navLinks } from "@/app/data/nav";
import UnmountStudio from "./Unmount";
import styles from "./Footer.module.css";

const elsewhere = [
  { title: "GitHub", href: "https://github.com/mahanmntz" },
  { title: "LinkedIn", href: "https://linkedin.com/in/mahanmntz" },
  { title: "Instagram", href: "https://instagram.com/mahanmntz" },
];

const colophon = [
  { title: "Next.js", href: "https://nextjs.org" },
  { title: "React", href: "https://react.dev" },
  { title: "Sanity", href: "https://sanity.io" },
];

export default function Footer() {
  return (
    <UnmountStudio>
      <footer className={styles.footer}>
        <div className={styles.inner}>
          <div className={styles.main}>
            <div className={styles.identity}>
              <Link href="/" prefetch={false} className={styles.brand}>
                <span className={styles.mark} aria-hidden="true" />
                Mahan Montazeri
              </Link>
              <p>Code, notes, and life outside the editor.</p>
            </div>
            <nav aria-label="Footer navigation" className={styles.group}>
              <p>Explore</p>
              <ul>
                {navLinks.filter(({ href }) => href !== "/").map(({ title, href }) => (
                  <li key={href}><Link href={href} prefetch={false}>{title}</Link></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Social profiles" className={styles.group}>
              <p>Elsewhere</p>
              <ul>
                {elsewhere.map(({ title, href }) => (
                  <li key={href}>
                    <a href={href}>{title} <span aria-hidden="true">↗</span></a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.end}>
            <small>© {new Date().getUTCFullYear()} Mahan Montazeri</small>
            <div className={styles.colophon}>
              <span>Built with</span>
              {colophon.map(({ title, href }) => (
                <a key={href} href={href}>{title}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </UnmountStudio>
  );
}
