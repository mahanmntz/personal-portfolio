type SlideProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
};

export const Slide = ({ children, className, delay = 0 }: SlideProps) => (
  <div
    className="portfolio-section-enter"
    style={delay > 0 ? { animationDelay: `${delay}s` } : undefined}
  >
    <div className={className}>{children}</div>
  </div>
);
