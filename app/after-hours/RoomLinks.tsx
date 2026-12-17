"use client";

import { useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { roomHref, roomId, rooms, type Room } from "./rooms";
import styles from "./rooms.module.css";

export default function RoomLinks({ active }: { active: Room }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const explicitNavigation = useRef(false);
  useEffect(() => {
    // Preserve links from when all four sections shared one document.
    const legacy = new URLSearchParams(location.search).has("room") ? undefined : roomId(location.hash.slice(1));
    if (legacy && legacy !== active) router.replace(roomHref(legacy), { scroll: false });
  }, [active, router]);

  return (
    <nav aria-label="After Hours chapters" className={styles.chapters} aria-busy={pending}>
      {rooms.map((room) => (
        <Link key={room.id} href={roomHref(room.id)} prefetch={false}
          aria-current={active === room.id ? "page" : undefined}
          scroll={false}
          onNavigate={(event) => {
            if (active === room.id || pending) {
              event.preventDefault();
              return;
            }
            event.preventDefault();
            explicitNavigation.current = true;
            startTransition(() => router.push(roomHref(room.id), { scroll: false }));
          }}>
          <span className={styles.chapterNumber}>{room.number}</span>
          <span className={styles.chapterTitle}>{room.title}</span>
          <span aria-hidden="true" className={styles.chapterLight} />
        </Link>
      ))}
      <span className={styles.sr} role="status">{pending && explicitNavigation.current ? "Opening chapter…" : ""}</span>
    </nav>
  );
}
