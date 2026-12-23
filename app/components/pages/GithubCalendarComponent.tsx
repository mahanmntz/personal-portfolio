import ContributionGraph from "./ContributionGraph";
import snapshot from "@/public/contributions.json";
import type { Activity } from "react-activity-calendar";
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
        <ContributionGraph initial={snapshot.periods.last.contributions as Activity[]} asOf={snapshot.asOf} />
      </Slide>
    </section>
  );
}
