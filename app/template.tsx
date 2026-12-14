// A CSS-only page transition leaves the server-rendered content visible immediately.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="portfolio-page-enter">{children}</div>;
}
