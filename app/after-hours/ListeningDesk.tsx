"use client";

import { useState } from "react";
import { HiArrowUpRight, HiBackward, HiForward, HiMusicalNote, HiOutlineArrowPathRoundedSquare, HiOutlinePlayCircle, HiXMark } from "react-icons/hi2";
import { FaSpotify } from "react-icons/fa";
import styles from "./listening.module.css";

export type ListeningRecord = { id: string; title: string; cover?: string; url: string; detail?: string; note?: string };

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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {record.cover && <img key={record.id} src={record.cover} alt="" width={112} height={112} decoding="async" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />}
            </span>
          </div>
          <div className={styles.track} aria-live="polite">
            <small>RECORD {String(selected + 1).padStart(2, "0")} / {String(records.length).padStart(2, "0")}</small>
            <h3>{record.title}</h3>
            <span>{record.detail || "From my public Spotify collection"}</span>
            {record.note && <p className={styles.recordNote}>{record.note}</p>}
          </div>
        </div>
        <div className={styles.buttons}>
          <button title="Previous playlist" aria-label="Previous playlist" disabled={records.length < 2} onClick={() => choose(selected - 1)}><HiBackward aria-hidden="true" /></button>
          <button className={styles.listen} onClick={() => setEmbed((previous) => !previous)} aria-expanded={embed}>
            {embed ? <HiXMark aria-hidden="true" /> : <HiOutlinePlayCircle aria-hidden="true" />}{embed ? "Close player" : "Listen"}
          </button>
          <button title="Next playlist" aria-label="Next playlist" disabled={records.length < 2} onClick={() => choose(selected + 1)}><HiForward aria-hidden="true" /></button>
          <button title="Shuffle selection" aria-label="Shuffle selection" disabled={records.length < 2} onClick={shuffle}><HiOutlineArrowPathRoundedSquare aria-hidden="true" /></button>
          <a href={record.url} target="_blank" rel="noopener noreferrer" title="Open in Spotify" aria-label="Open selected playlist in Spotify"><FaSpotify aria-hidden="true" /></a>
        </div>
        {embed && <div className={styles.embed}>
          <iframe key={record.id} title={`Spotify player: ${record.title}`} src={`https://open.spotify.com/embed/playlist/${record.url.split("/").pop()}`} width="100%" height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
          <a href={record.url} target="_blank" rel="noopener noreferrer">Player not loading? Open in Spotify <HiArrowUpRight aria-hidden="true" /></a>
        </div>}
      </div>
      <div className={styles.queue}>
        <div className={styles.queueHeader}><span>RECORD CRATE</span><span>{records.length} PLAYLISTS</span></div>
        <ul aria-label="Playlist selection">
          {records.map((item, index) => <li key={item.id}>
            <button type="button" aria-pressed={selected === index} onClick={() => choose(index)}>
              <span className={styles.queueIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.miniArt}><HiMusicalNote aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {item.cover && <img src={item.cover} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />}
              </span>
              <span className={styles.queueTitle}>{item.title}</span>
              <span className={styles.indicator} aria-hidden="true">{selected === index ? "●" : "›"}</span>
            </button>
          </li>)}
        </ul>
      </div>
    </div>
  );
}
