import styles from "./loading.module.css";

export default function Loading() {
  return (
    <main className={styles.shell}>
      <div role="status" className={styles.status}>
        <div className={styles.badge} aria-hidden="true">
          <span className="portfolio-splash-mark" />
        </div>
        <p>Loading portfolio<span aria-hidden="true">…</span></p>
      </div>
    </main>
  );
}
