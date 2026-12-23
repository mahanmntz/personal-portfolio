import { sameOriginSanityImage } from "@/lib/sanity-thumbnail";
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
      src={sameOriginSanityImage(urlFor(src).width(1440).quality(80).url())}
      alt={alt}
      loading="lazy"
      width={1920}
      height={1080}
      sizes="100vw"
    />
  );
}
