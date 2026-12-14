import Link from "next/link";
import type { HTMLAttributeAnchorTarget, ReactNode } from "react";

export default function RefLink({
  href,
  children,
  className,
  target = "_blank",
}: {
  href?: string | null;
  children?: ReactNode;
  className?: string;
  target?: HTMLAttributeAnchorTarget;
}) {
  const value = href?.trim();
  if (!value) return <span className={className}>{children}</span>;

  if ((value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) ||
      value.startsWith("#")) {
    return <Link href={value} className={className}>{children}</Link>;
  }

  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      if (!url.searchParams.has("ref")) {
        url.searchParams.set("ref", "mahanmontazeri.ir");
      }
      return (
        <Link href={url.href} rel="noopener" target={target} className={className}>
          {children}
        </Link>
      );
    }
    if (url.protocol === "mailto:" || url.protocol === "tel:") {
      return <a href={url.href} className={className}>{children}</a>;
    }
  } catch {
    // Sanity may contain an empty or invalid optional outbound URL.
  }
  return <span className={className}>{children}</span>;
}
