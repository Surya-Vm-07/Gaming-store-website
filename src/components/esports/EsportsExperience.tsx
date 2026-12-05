"use client";

import { useState, type JSX, type ReactNode } from "react";
import { RegisterModal } from "./RegisterModal";
import { TournamentCard } from "./TournamentCard";
import { Reveal } from "@/components/ui/Reveal";
import { TOURNAMENTS } from "@/data/tournaments";

interface EsportsExperienceProps {
  /** Server-rendered marquees passed in as slots so they stay out of the client bundle. */
  leaderboard: ReactNode;
  titles: ReactNode;
}

/** Esports orchestrator: leaderboard, tournament grid, supported titles; owns the register target. */
export function EsportsExperience({ leaderboard, titles }: EsportsExperienceProps): JSX.Element {
  const [registerTargetId, setRegisterTargetId] = useState<string | null>(null);

  return (
    <>
      {leaderboard}
      <section className="container-x pb-24 md:pb-36" aria-labelledby="events-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-volt">Dec 2026 – Feb 2027</p>
            <h2 id="events-title" className="mt-3 text-h2 font-bold uppercase">
              Upcoming brackets
            </h2>
          </div>
          <p className="max-w-sm text-sm text-mute">
            Single elimination, best-of-three, played on the Pro FPS floor and cast from the stage.
          </p>
        </div>
        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          {TOURNAMENTS.map((t, i) => (
            <Reveal as="li" key={t.id} delay={(i % 2) * 0.08}>
              <TournamentCard tournament={t} onRegister={setRegisterTargetId} />
            </Reveal>
          ))}
        </ul>
      </section>
      {titles}
      <RegisterModal tournamentId={registerTargetId} onClose={() => setRegisterTargetId(null)} />
    </>
  );
}
