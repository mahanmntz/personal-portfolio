"use client";
import { useRef } from "react";
import { HiOutlineBookOpen, HiXMark } from "react-icons/hi2";
import Artwork from "./Artwork";
import styles from "./media.module.css";

export default function BookCard({title, author, cover, note, external}: {
  title: string; author: string; cover?: string; note?: string; external?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  return <li className={styles.card} data-kind="book">
    <button ref={opener} className={styles.bookButton} type="button" aria-label={`Details for ${title}`} onClick={() => dialog.current?.showModal()}>
      <span className={styles.art}><span className={styles.artIcon} aria-hidden="true"><HiOutlineBookOpen /></span>
        {cover && <Artwork key={cover} src={cover} alt="" width={400} height={560} loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
      </span>
      <span className={styles.copy}><strong>{title}</strong><span>{author}</span></span>
    </button>
    <dialog ref={dialog} className={styles.bookDialog} aria-label={title} onClose={() => opener.current?.focus({preventScroll:true})}
      onClick={(event) => {if(event.target === event.currentTarget) event.currentTarget.close();}}>
      <div className={styles.bookDetail}>
        <button className={styles.closeBook} aria-label="Close book details" onClick={() => dialog.current?.close()}><HiXMark /></button>
        {cover && <div className={styles.detailArt}><Artwork src={cover} alt="" width={400} height={560} decoding="async" referrerPolicy="no-referrer" /></div>}
        <div><h3>{title}</h3><p>{author}</p>{note && <p>{note}</p>}
          {external && <a href={external} target="_blank" rel="noopener noreferrer">More about this book ↗</a>}
        </div>
      </div>
    </dialog>
  </li>;
}
