import DeferredContributionGraph from "./DeferredContributionGraph";
import { Slide } from "@/app/animation/Slide";
import ScrambleText from "@/app/animation/ScrambleText";

export default function GithubCalendarComponent() {
  return (
    <section>
      <Slide delay={0.16} className="mb-8">
        <h2 className="font-incognito text-4xl font-bold tracking-tight">
          <ScrambleText text="Contribution Graph" />
        </h2>
      </Slide>

      <Slide delay={0.18}>
        <DeferredContributionGraph />
      </Slide>
    </section>
  );
}
