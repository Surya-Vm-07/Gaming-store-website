export type GameFormat = "5v5" | "1v1";
export type TournamentStatus = "open" | "filling" | "full" | "live";

export interface BracketMatch {
  id: string;
  round: 0 | 1 | 2;
  a: string;
  b: string;
  winner?: "a" | "b";
}

export interface Tournament {
  id: string;
  name: string;
  game: string;
  format: GameFormat;
  /** ISO date-time */
  startsAt: string;
  entryFee: number;
  prizePool: number;
  slotsTotal: number;
  slotsTaken: number;
  bracket: readonly BracketMatch[];
}

export interface RegistrationInput {
  tournamentId: string;
  teamName: string;
  captain: string;
  email: string;
  rosterSize: number;
}

export interface Registration extends RegistrationInput {
  code: string;
  createdAt: number;
}

export interface LeaderboardEntry {
  rank: number;
  handle: string;
  title: string;
  rating: number;
  delta: number;
}
