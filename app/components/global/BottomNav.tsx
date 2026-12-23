"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/app/data/nav";

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/studio")) return null;

  return (
    <nav aria-label="Main mobile navigation" className="mobile-dock md:hidden">
      {navLinks.map(({ href, title, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link key={href} href={href} prefetch={false} aria-label={title} aria-current={active ? "page" : undefined}>
            <Icon aria-hidden="true" />
            <span>{title === "After Hours" ? "After Hours" : title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
