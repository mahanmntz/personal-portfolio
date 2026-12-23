"use client";

import { useState } from "react";
import { HiArrowUpRight, HiBookmark, HiBackward, HiForward, HiMusicalNote, HiOutlineArrowPathRoundedSquare, HiOutlinePlayCircle, HiXMark } from "react-icons/hi2";
import { FaSpotify } from "react-icons/fa";
import styles from "./listening.module.css";
import Artwork from "./Artwork";

export type ListeningRecord = { id: string; title: string; cover?: string; url: string; detail?: string; note?: string; pinned?: boolean };

export default function ListeningDesk({ records }: { records: ListeningRecord[] }) {
  const [selected, setSelected] = useState(0);
  const [embed, setEmbed] = useState(false);
  const record = records[selected];
  if (!record) return null;
  const choose = (index: number) => {
    const next = (index + records.length) % records.length;
    if (next === selected) return;
    setEmbed(false);
    setSelected(next);
  };
  const shuffle = () => choose(selected + 1 + Math.floor(Math.random() * (records.length - 1)));
  return (
    <div className={styles.desk}>
      <div className={styles.deck}>
        <div className={styles.deckTop}><span>AFTER HOURS FM</span><span><i /> SELECT A RECORD</span></div>
        <div className={styles.recordBody}>
          <div className={styles.vinyl} aria-hidden="true">
            <span className={styles.label}>
              <HiMusicalNote />
              {record.cover && <Artwork key={record.id} src={record.cover} alt="" width={112} height={112} decoding="async" referrerPolicy="no-referrer" />}
            </span>
          </div>
          <div className={styles.track} aria-live="polite">
            <small>{record.pinned && "PINNED · "}RECORD {String(selected + 1).padStart(2, "0")} / {String(records.length).padStart(2, "0")}</small>
            <h3>{record.title}</h3>
            <span>{record.detail || "From my public Spotify collection"}</span>
            {record.note && <p className={styles.recordNote}>{record.note}</p>}
          </div>
        </div>
        <div className={styles.buttons}>
          <button title="Previous playlist" aria-label="Previous playlist" disabled={records.length < 2} onClick={() => choose(selected - 1)}><HiBackward aria-hidden="true" /></button>
          <button className={styles.listen} onClick={() => setEmbed((previous) => !previous)} aria-expanded={embed}>
            {embed ? <HiXMark aria-hidden="true" /> : <HiOutlinePlayCircle aria-hidden="true" />}{embed ? "Close" : "Listen"}
          </button>
          <button title="Next playlist" aria-label="Next playlist" disabled={records.length < 2} onClick={() => choose(selected + 1)}><HiForward aria-hidden="true" /></button>
          <button title="Shuffle selection" aria-label="Shuffle selection" disabled={records.length < 2} onClick={shuffle}><HiOutlineArrowPathRoundedSquare aria-hidden="true" /></button>
          <a href={record.url} target="_blank" rel="noopener noreferrer" title="Open in Spotify" aria-label="Open selected playlist in Spotify"><FaSpotify aria-hidden="true" /></a>
        </div>
        {embed && <div className={styles.embed}>
          <iframe key={record.id} title={`Spotify player: ${record.title}`} src={`https://open.spotify.com/embed/playlist/${record.url.split("/").pop()}`} width="100%" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
          <a href={record.url} target="_blank" rel="noopener noreferrer">Player not loading? Open in Spotify <HiArrowUpRight aria-hidden="true" /></a>
        </div>}
      </div>
      <div className={styles.queue}>
        <div className={styles.queueHeader}><span>RECORD CRATE</span><span>{records.length} PLAYLISTS</span></div>
        <ul aria-label="Playlist selection">
          {records.map((item, index) => <li key={item.id}>
            {index === 0 && item.pinned && <p className={styles.queueGroup}>PINNED</p>}
            {index > 0 && !item.pinned && records[index - 1].pinned && <p className={styles.queueGroup}>ALL OTHER RECORDS</p>}
            <button type="button" aria-pressed={selected === index} onClick={() => choose(index)}>
              <span className={styles.queueIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.miniArt}><HiMusicalNote aria-hidden="true" />
                {item.cover && <Artwork key={item.cover} src={item.cover} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
              </span>
              <span className={styles.queueTitle}>{item.title}</span>
              <span className={styles.indicator} aria-hidden="true">{selected === index ? "●" : item.pinned ? <HiBookmark aria-label="Pinned" /> : "›"}</span>
            </button>
          </li>)}
        </ul>
      </div>
    </div>
  );
}
