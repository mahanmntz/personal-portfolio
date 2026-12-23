import ContributionGraph from "./ContributionGraph";
import snapshot from "@/public/contributions.json";
import type { Activity } from "react-activity-calendar";
import { Slide } from "@/app/animation/Slide";

export default function GithubCalendarComponent() {
  return (
    <section>
      <Slide delay={0.16} className="mb-4 md:mb-6">
        <h2 className="font-incognito text-3xl font-semibold tracking-tight">
          GitHub activity
        </h2>
      </Slide>

      <Slide delay={0.18} className="-mx-4 md:mx-0">
        <ContributionGraph initial={snapshot.periods.last.contributions as Activity[]} asOf={snapshot.asOf} />
      </Slide>
    </section>
  );
}
