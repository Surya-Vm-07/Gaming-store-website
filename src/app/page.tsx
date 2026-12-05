import { LeaderboardMarquee } from "@/components/esports/LeaderboardMarquee";
import { FeaturedGear } from "@/components/home/FeaturedGear";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { StatsStrip } from "@/components/home/StatsStrip";
import { TournamentTeaser } from "@/components/home/TournamentTeaser";
import { ZonesPreview } from "@/components/home/ZonesPreview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <ZonesPreview />
      <FeaturedGear />
      <TournamentTeaser />
      <LeaderboardMarquee />
      <FinalCta />
    </>
  );
}
