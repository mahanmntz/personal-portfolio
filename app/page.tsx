import { homeQuery } from "@/lib/sanity.query";
import type { ProfileType, JobType, ProjectType } from "@/types";
import HeroSvg from "./assets/icons/HeroSvg";
import Job from "./components/pages/Job";
import FeaturedProjects from "./components/pages/FeaturedProjects";
import TechStack from "./components/pages/TechStack";
import Social from "./components/shared/Social";
import NextPage from "./components/shared/NextPage";
import { Slide } from "./animation/Slide";
import { sanityFetch } from "@/lib/sanity.client";
import ContributionGraph from "./components/pages/GithubCalendarComponent";

export default async function Home() {
  const { profile, projects, jobs } = await sanityFetch<{
    profile: Pick<ProfileType, "_id" | "headline" | "shortBio"> | null;
    projects: ProjectType[];
    jobs: JobType[];
  }>({
    query: homeQuery,
    tags: ["profile", "project", "job"],
  });

  return (
    <main className="max-w-7xl mx-auto md:px-16 px-6 lg:mt-8 mt-4">
      <section className="flex xl:flex-row flex-col xl:items-center items-start xl:justify-center justify-between gap-x-12 mb-12">
        <div key={profile?._id} className="lg:max-w-2xl max-w-2xl">
          <Slide>
            <h1 className="font-incognito font-semibold tracking-tight text-3xl sm:text-5xl mb-6 lg:leading-[3.7rem] leading-tight min-w-0">
              {profile?.headline === "Software Engineer — Backend (Go · TypeScript · Python)" ? "Backend Software Engineer" : (profile?.headline ?? "Software Engineer").replace(/\s+[—–]\s+/g, ", ")}
            </h1>
            <p className="text-base dark:text-zinc-400 text-zinc-600 leading-relaxed">
              {profile?.shortBio && profile.shortBio !== "Backend engineer - relentless product builder." ? profile.shortBio : "Software engineer focused on reliable backend systems, practical full-stack products, and applied AI."}
            </p>
          </Slide>
          <Slide delay={0.1}>
            <Social type="social" />
          </Slide>
        </div>
        <Slide delay={0.14}>
          <HeroSvg />
        </Slide>
      </section>
      <ContributionGraph />
      <FeaturedProjects projects={projects} />
      <Job jobs={jobs} />
      <TechStack />
      <Slide delay={0.2}>
        <NextPage
          href="/about"
          eyebrow="Curious who's behind all this?"
          title="More about me"
        />
      </Slide>
    </main>
  );
}
