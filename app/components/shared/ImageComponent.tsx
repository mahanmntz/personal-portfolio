import Image from "next/image";
import { urlFor } from "@/lib/sanity.image";

type imageProp = {
  src: {};
  alt: string;
};

export default function ImageComponent({ src, alt }: imageProp) {
  return (
    <Image
      className="rounded-sm object-contain object-left-top aspect-auto duration-300"
      src={urlFor(src).width(1440).quality(80).url()}
      alt={alt}
      loading="lazy"
      width={1920}
      height={1080}
      placeholder="blur"
      sizes="100vw"
      blurDataURL={urlFor(src).width(24).blur(10).quality(20).url()}
    />
  );
}
