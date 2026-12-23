import styles from "./loading.module.css";

export default function Loading() {
  return (
    <main className={styles.shell}>
      <div role="status" className={styles.status}>
        <span className="portfolio-splash-mark" aria-hidden="true" />
        <p>Loading portfolio<span aria-hidden="true">…</span></p>
      </div>
    </main>
  );
}
