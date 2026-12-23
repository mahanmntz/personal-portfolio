import { sanityThumbnail } from "@/lib/sanity-thumbnail";
import LogoImage from "../shared/LogoImage";
import type { JobType } from "@/types";
import { Slide } from "../../animation/Slide";
import RefLink from "../shared/RefLink";
import EmptyState from "../shared/EmptyState";
import { RiBriefcase3Fill, RiBuilding4Line, RiBookOpenLine } from "react-icons/ri";
import ScrambleText from "../../animation/ScrambleText";

// CV-backed public entries until each company is published in Studio.
const cvJobs: JobType[] = [
  { _id: "cv-arzhan", name: "Arzhan Groups", jobTitle: "Full-stack software engineering", startDate: "2026-10-01", endDate: "", logo: "/experience-arzhan.png", url: "https://zeebara.ir", description: "Develops product features with TypeScript, Node.js, Express, MongoDB and Next.js for salon booking and management. Improves API performance, application security and AI workflows." },
  { _id: "cv-mila", name: "Mila’s Journey", jobTitle: "Backend engineering", startDate: "2026-09-01", endDate: "", logo: "/experience-mila.svg", url: "", description: "Builds authentication, order and payment services using NestJS, including asynchronous print-render processing with BullMQ and S3 storage." },
  { _id: "cv-studo", name: "Studo", jobTitle: "Technical leadership & backend engineering", startDate: "2026-05-01", endDate: "", logo: "/studo-brand.webp", url: "https://studoux.ir", description: "Leads a four-person team building focus tracking and layered REST services. Develops Redis-backed authentication, real-time features and Flutter/web integrations." },
  { _id: "cv-freelance", name: "Freelance", jobTitle: "Software engineering", startDate: "2024-07-01", endDate: "2026-10-01", logo: "/experience-freelance.svg", url: "", description: "Designed and deployed modular APIs and microservices in Go, TypeScript and Python, using Docker/Linux and integration testing." },
];
const key = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "");
const same = (a: string, b: string) => {
  const aKey = key(a), bKey = key(b);
  return aKey === bKey || (aKey.startsWith("freelanc") && bKey.startsWith("freelanc")) ||
    (aKey.startsWith("milasjourney") && bKey.startsWith("milasjourney"));
};
function logoFor(job: JobType) {
  const name = key(job.name);
  if (name.includes("arzhan")) return "/experience-arzhan.png";
  if (name === "mila" || name.startsWith("milasjourney")) return "/experience-mila.svg";
  if (name === "studo") return "/studo-brand.webp";
  return job.logo ? sanityThumbnail(job.logo, 100) : undefined;
}
function month(date: string) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export default function Job({ jobs }: { jobs: JobType[] }) {
  const published = jobs.filter(job => job._id !== "c3216924-650b-4018-a25a-7fc9c69d4b00");
  const entries = [...published, ...cvJobs.filter(cv => !published.some(job => same(job.name, cv.name)))].sort((a, b) => b.startDate.localeCompare(a.startDate));
  return (
    <section className="mt-20 md:mt-28">
      <Slide delay={0.16}>
        <div className="mb-16">
          <h2 className="font-incognito text-4xl mb-4 font-bold tracking-tight">
            <ScrambleText text="Work Experience" />
          </h2>
        </div>
      </Slide>

      {entries.length > 0 ? (
        <Slide delay={0.18}>
          <div className="grid lg:grid-cols-2 grid-cols-1 gap-x-12 gap-y-10">
            {entries.map((job) => (
              <div
                key={job._id}
                className="flex items-start lg:gap-x-6 gap-x-4 max-w-2xl relative before:absolute before:bottom-0 before:top-[5rem] before:left-9 before:w-[1px] before:h-[calc(100%-70px)] dark:before:bg-zinc-800 before:bg-zinc-200"
              >
                <RefLink
                  href={job.url}
                  className="grid place-items-center min-h-[72px] min-w-[72px] shrink-0 relative"
                >
                  <LogoImage key={logoFor(job) || job._id} src={logoFor(job)}
                    name={job.name} size={key(job.name).includes("mila") ? 72 : 54} eager
                    fallback={key(job.name).includes("arzhan") ? <RiBuilding4Line className="h-9 w-9" /> :
                      key(job.name).includes("mila") ? <RiBookOpenLine className="h-9 w-9" /> :
                      <RiBriefcase3Fill className="h-9 w-9" />} />
                </RefLink>
                <div className="flex flex-col items-start">
                  <h3 className="text-xl font-semibold">{job.name}</h3>
                  <p>{job.jobTitle}</p>
                  <time className="text-sm text-zinc-500 mt-2 tracking-widest uppercase">
                    {month(job.startDate)} -{" "}
                    {job.endDate ? (
                      month(job.endDate)
                    ) : (
                      <span className="dark:text-primary-color text-tertiary-color">
                        Present
                      </span>
                    )}
                  </time>
                  <p className="tracking-tight dark:text-zinc-400 text-zinc-600 my-4">
                    {job.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Slide>
      ) : (
        <EmptyState
          icon={<RiBriefcase3Fill />}
          title="Work Experience Not Provided"
          message="We could not find any work experience at the moment. To add one, visit the Sanity studio to start editing the content."
        />
      )}
    </section>
  );
}
