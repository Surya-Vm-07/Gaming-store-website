import type { Metadata } from "next";
import { EsportsExperience } from "@/components/esports/EsportsExperience";
import { LeaderboardMarquee } from "@/components/esports/LeaderboardMarquee";
import { TitlesMarquee } from "@/components/esports/TitlesMarquee";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Esports · Tournaments",
  description: "Valorant, CS2, EA FC and Tekken 8 brackets with ₹12.5 lakh in prizes. See the live ladder and register your team.",
};

export default function EsportsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Season 4 · ₹12.5L in prizes"
        title="Enter the bracket"
        subtitle="Four events this season across tactical shooters, football and fighters. Register in under a minute; your slot holds until check-in."
      />
      <EsportsExperience leaderboard={<LeaderboardMarquee heading={false} />} titles={<TitlesMarquee />} />
    </>
  );
}
