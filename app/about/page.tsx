import { sanityThumbnail } from "@/lib/sanity-thumbnail";
import Image from "next/image";
import { Metadata } from "next";
import { profileQuery } from "@/lib/sanity.query";
import type { ProfileType } from "@/types";
import { PortableText } from "@portabletext/react";
import { BiEnvelope, BiLinkExternal, BiSolidDownload } from "react-icons/bi";
import { CustomPortableText } from "../components/shared/CustomPortableText";
import Usage from "../components/pages/Usage";
import { Slide } from "../animation/Slide";
import { sanityFetch } from "@/lib/sanity.client";
import RefLink from "../components/shared/RefLink";
import NextPage from "../components/shared/NextPage";


export const metadata: Metadata = {
  title: "About | Mahan Montazeri",
  metadataBase: new URL("https://mahanmontazeri.ir/about"),
  description:
    "Learn more about my skills, experience and technical background",
  openGraph: {
    title: "About | Mahan Montazeri",
    url: "https://mahanmontazeri.ir/about",
    description:
      "Learn more about my skills, experience and technical background",
    images:
      "/og.png",
  },
};

export default async function About() {
  const profile: ProfileType = await sanityFetch({
    query: profileQuery,
    tags: ["profile"],
  });

  return (
    <main className="relative lg:max-w-7xl mx-auto max-w-3xl md:px-16 px-6">
      <div key={profile?._id}>
        <section className="relative grid lg:grid-cols-custom grid-cols-1 gap-x-6 justify-items-center">
          <div className="order-2 lg:order-none">
            <Slide>
              <h1 className="font-incognito font-semibold tracking-tight sm:text-5xl text-3xl lg:leading-tight basis-1/2 mb-6">
                Hi, I’m {profile?.fullName ?? "Mahan Montazeri"}.
                <span className="block mt-3 text-lg sm:text-2xl font-medium leading-snug tracking-normal text-zinc-600 dark:text-zinc-400">Software engineer, building useful products and reliable systems.</span>
              </h1>

              <div className="dark:text-zinc-400 text-zinc-600 leading-relaxed">
                {profile?.fullBio ? (
                  <PortableText
                    value={profile?.fullBio}
                    components={CustomPortableText}
                  />
                ) : (
                  "Your bio information will show up here"
                )}
              </div>
            </Slide>
          </div>

          <aside className="flex flex-col lg:justify-self-center justify-self-start gap-y-8 lg:order-1 order-none mb-12">
            <Slide delay={0.1}>
              <div className="sticky top-10">
                {profile?.profileImage?.image ? (
                  <Image
                    className="rounded-2xl mb-4 object-cover max-h-96 w-full aspect-square bg-top transition-transform duration-300 ease-out md:hover:scale-[1.05] md:hover:-rotate-2"
                    src={sanityThumbnail(profile?.profileImage?.image, 800)}
                    width={400}
                    height={400}
                    alt={profile?.profileImage.alt}
                    placeholder="blur"
                    blurDataURL={profile?.profileImage.lqip}
                    priority
                  />
                ) : (
                  <div className="aspect-square w-full max-w-[400px] bg-zinc-500 mb-4"></div>
                )}

                <div className="flex flex-col text-center gap-y-4">
                  <div className="flex items-center gap-x-3">
                    <RefLink
                      href="https://drive.google.com/file/d/14zfyLkZIXMrZveKrpsexpX5DHiKkvVFE/view"
                      className="flex items-center justify-center text-center gap-x-2 basis-[90%] dark:bg-primary-bg bg-zinc-100 border border-transparent dark:hover:border-zinc-700 hover:border-zinc-200 rounded-md py-2 text-lg font-incognito font-semibold"
                    >
                      View Résumé <BiLinkExternal className="text-base" />
                    </RefLink>
                    <a
                      href="https://drive.google.com/uc?export=download&id=14zfyLkZIXMrZveKrpsexpX5DHiKkvVFE"
                      className="flex items-center justify-center text-center dark:text-primary-color text-secondary-color hover:underline basis-[10%] dark:bg-primary-bg bg-zinc-100 border border-transparent dark:hover:border-zinc-700 hover:border-zinc-200 rounded-md py-3 text-lg"
                      title="Download Resume"
                    >
                      <BiSolidDownload
                        className="text-lg"
                        aria-label="Download Resume"
                      />
                    </a>
                  </div>

                  <a
                    href={`mailto:${profile?.email}`}
                    className="flex items-center gap-x-2 hover:text-primary-color"
                  >
                    <BiEnvelope className="text-lg" />
                    {profile?.email ?? "Email address no available"}
                  </a>
                </div>
              </div>
            </Slide>
          </aside>
        </section>
        <Slide delay={0.14}>
          <Usage />
        </Slide>
        <Slide delay={0.16}>
          <NextPage
            href="/projects"
            eyebrow="Up next — see what I've built"
            title="Explore my projects"
          />
        </Slide>
      </div>
    </main>
  );
}
