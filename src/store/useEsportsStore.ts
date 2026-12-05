import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { TOURNAMENTS } from "@/data/tournaments";
import { randomCode } from "@/lib/format";
import type { Registration, RegistrationInput } from "@/types/esports";

export type RegisterResult =
  | { ok: true; registration: Registration }
  | { ok: false; reason: "full" | "duplicate" | "unknown" };

interface EsportsState {
  registrations: Registration[];
  extraSlots: Record<string, number>;
  register: (input: RegistrationInput) => RegisterResult;
}

export const useEsportsStore = create<EsportsState>()(
  persist(
    (set, get) => ({
      registrations: [],
      extraSlots: {},
      register: (input) => {
        const tournament = TOURNAMENTS.find((t) => t.id === input.tournamentId);
        if (!tournament) return { ok: false, reason: "unknown" };
        const { registrations, extraSlots } = get();
        if (registrations.some((r) => r.tournamentId === input.tournamentId)) {
          return { ok: false, reason: "duplicate" };
        }
        const taken = tournament.slotsTaken + (extraSlots[input.tournamentId] ?? 0);
        if (taken >= tournament.slotsTotal) return { ok: false, reason: "full" };

        const registration: Registration = { ...input, code: randomCode(6), createdAt: Date.now() };
        set({
          registrations: [...registrations, registration],
          extraSlots: { ...extraSlots, [input.tournamentId]: (extraSlots[input.tournamentId] ?? 0) + 1 },
        });
        return { ok: true, registration };
      },
    }),
    {
      name: "nx-esports",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ registrations: state.registrations, extraSlots: state.extraSlots }),
      skipHydration: true,
    },
  ),
);

export function useSlotsTaken(tournamentId: string): number {
  return useEsportsStore((state) => {
    const base = TOURNAMENTS.find((t) => t.id === tournamentId)?.slotsTaken ?? 0;
    return base + (state.extraSlots[tournamentId] ?? 0);
  });
}

export function useIsRegistered(tournamentId: string): boolean {
  return useEsportsStore((state) => state.registrations.some((r) => r.tournamentId === tournamentId));
}
