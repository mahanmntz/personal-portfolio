"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { navLinks } from "@/app/data/nav";
import { roomHref, rooms, roomId } from "@/app/after-hours/rooms";

export default function SwipeNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (pathname.startsWith("/studio")) return;
    let start: { x: number; y: number; id: number; room: boolean } | undefined;
    let horizontal = false;
    let lastNavigation = 0;

    const blocked = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return true;
      if (target.closest("dialog[open],input,textarea,select,button,iframe,[contenteditable=true],[data-no-page-swipe]")) return true;
      for (let el: Element | null = target; el && el !== document.body; el = el.parentElement) {
        const style = window.getComputedStyle(el);
        if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(style.overflowX)) return true;
      }
      return false;
    };

    const setDirection = (step: number) => {
      document.documentElement.dataset.navDirection = step < 0 ? "back" : "forward";
    };
    const position = (path: string) => navLinks.findIndex(({href}) => href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      const dest = new URL(link.href, location.href);
      if (dest.origin !== location.origin) return;
      if (dest.pathname === "/after-hours" && pathname === "/after-hours") {
        const previous = roomId(new URLSearchParams(location.search).get("room")) ?? "gallery";
        const next = roomId(dest.searchParams.get("room")) ?? "gallery";
        setDirection(rooms.findIndex(r=>r.id===next)-rooms.findIndex(r=>r.id===previous));
      } else setDirection(position(dest.pathname)-position(pathname));
    };

    const onStart = (event: TouchEvent) => {
      start = undefined; horizontal = false;
      if (!window.matchMedia("(max-width: 767px)").matches || event.touches.length !== 1 || blocked(event.target)) return;
      const t = event.touches[0];
      // Leave Safari's system back/forward edge gestures intact.
      if (t.clientX < 22 || t.clientX > innerWidth - 22) return;
      start = { x: t.clientX, y: t.clientY, id: t.identifier, room: event.target instanceof Element && !!event.target.closest("[data-room]") };
    };
    const onMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1) { start = undefined; return; }
      const t = event.touches[0];
      if (t.identifier !== start.id) { start = undefined; return; }
      const dx = Math.abs(t.clientX - start.x), dy = Math.abs(t.clientY - start.y);
      if (!horizontal && dy > 14 && dy > dx) { start = undefined; return; }
      if (dx > 18 && dx > dy * 1.45) horizontal = true;
      if (horizontal && event.cancelable) event.preventDefault();
    };
    const onEnd = (event: TouchEvent) => {
      const initial = start; start = undefined;
      const t = event.changedTouches[0];
      if (!initial || !t || t.identifier !== initial.id || !horizontal || Date.now() - lastNavigation < 450) return;
      const dx = t.clientX - initial.x, dy = t.clientY - initial.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) <= Math.abs(dy) * 1.45) return;
      const step = dx < 0 ? 1 : -1;
      setDirection(step);
      if (initial.room && pathname === "/after-hours") {
        const active = roomId(new URLSearchParams(location.search).get("room")) ?? "gallery";
        const next = rooms[rooms.findIndex(r => r.id === active) + step];
        if (next) { lastNavigation = Date.now(); router.push(roomHref(next.id), { scroll: false }); return; }
      }
      const index = navLinks.findIndex(({ href }) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
      const next = index >= 0 ? navLinks[index + step] : undefined;
      if (next) { lastNavigation = Date.now(); router.push(next.href); }
    };
    const cancel = () => { start = undefined; horizontal = false; };
    document.addEventListener("click", onClick, true);
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", cancel);
    };
  }, [pathname, router]);
  return null;
}
