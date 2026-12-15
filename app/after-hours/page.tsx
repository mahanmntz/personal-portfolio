import type { Metadata } from "next";
import { groq } from "next-sanity";
import { HiOutlineCamera } from "react-icons/hi";
import { sanityFetch } from "@/lib/sanity.client";
import { urlFor } from "@/lib/sanity.image";
import PhotoGallery from "./PhotoGallery";
import type { GalleryPhoto } from "./photo";
import styles from "./gallery.module.css";

export const metadata: Metadata = {
  title: "After Hours | Mahan Montazeri",
  description: "A visual diary from Mahan Montazeri. Life outside the editor, one frame at a time.",
  alternates: { canonical: "/after-hours" },
  openGraph: {
    title: "After Hours | Mahan Montazeri",
    description: "Life outside the editor, one frame at a time.",
    url: "/after-hours",
    images: "/og.png",
  },
};

const query = groq`*[_type == "galleryPhoto" && defined(image.asset->metadata.dimensions.width)]
  | order(coalesce(takenOn, _createdAt) desc, _id asc) {
    _id, title, alt, caption, takenOn, image,
    "width": image.asset->metadata.dimensions.width
  }`;

type GalleryDocument = {
  _id: string;
  title?: string;
  alt?: string;
  caption?: string;
  takenOn?: string;
  image: { asset: { _ref: string } };
  width: number;
};

function toPhoto(doc: GalleryDocument): GalleryPhoto | null {
  if (!Number.isFinite(doc.width) || doc.width < 1) return null;
  const title = doc.title?.trim() || "Untitled photograph";
  const widths = Array.from(new Set([320, 640, 960].map((w) => Math.min(w, doc.width))));
  const thumbnail = (w: number) => urlFor(doc.image).width(w).quality(78).url();
  const takenOn = doc.takenOn ? new Date(`${doc.takenOn}T00:00:00Z`) : null;

  return {
    id: doc._id,
    title,
    alt: doc.alt?.trim() || title,
    caption: doc.caption?.trim(),
    date: takenOn && Number.isFinite(takenOn.getTime())
      ? new Intl.DateTimeFormat("en", {
          year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
        }).format(takenOn)
      : undefined,
    thumbnail: thumbnail(Math.min(640, doc.width)),
    sources: widths.map((w) => `${thumbnail(w)} ${w}w`).join(", "),
    full: urlFor(doc.image).width(Math.min(1600, doc.width)).height(1600).quality(84).url(),
  };
}

export default async function AfterHours() {
  let photos: GalleryPhoto[] | null = null;
  try {
    const documents = await sanityFetch<GalleryDocument[]>({ query, tags: ["galleryPhoto"] });
    photos = documents.map(toPhoto).filter((photo): photo is GalleryPhoto => photo !== null);
  } catch {
    // A CMS outage isn't the same as an empty gallery.
  }

  return (
    <main className={`${styles.page} portfolio-page-enter`}>
      <header className={styles.heading}>
        <div className={styles.eyebrow}><span /> Beyond the portfolio</div>
        <h1>After Hours<span>.</span></h1>
        <p>Life outside the editor, one frame at a time.</p>
      </header>

      <section className={styles.gallery} aria-labelledby="gallery-title">
        <div className={styles.sectionLine}>
          <h2 id="gallery-title"><HiOutlineCamera aria-hidden="true" /> Gallery</h2>
          {photos && <span>{String(photos.length).padStart(2, "0")} {photos.length === 1 ? "FRAME" : "FRAMES"}</span>}
        </div>
        {photos?.length ? <PhotoGallery photos={photos} /> : (
          <div className={styles.empty}>
            <div className={styles.focusFrame} aria-hidden="true"><i /><i /><i /><i /><HiOutlineCamera /></div>
            <p>{photos ? "The first frames are on their way." : "The gallery is temporarily unavailable."}</p>
            <span>{photos ? "Check back for new photographs." : "Try again in a moment."}</span>
          </div>
        )}
      </section>
    </main>
  );
}
