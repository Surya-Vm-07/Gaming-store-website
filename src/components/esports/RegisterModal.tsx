"use client";

import { useState, type FormEvent, type JSX } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ROSTER_SIZE, TOURNAMENTS } from "@/data/tournaments";
import { useSound } from "@/hooks/useSound";
import { cn } from "@/lib/cn";
import { formatDay, formatINR } from "@/lib/format";
import { useEsportsStore } from "@/store/useEsportsStore";
import { useUiStore } from "@/store/useUiStore";
import type { Registration, Tournament } from "@/types/esports";

interface Fields {
  teamName: string;
  captain: string;
  email: string;
  rosterSize: number;
  rules: boolean;
}

type Errors = Partial<Record<keyof Fields | "form", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: Fields, solo: boolean): Errors {
  const e: Errors = {};
  if (!solo && f.teamName.trim().length < 3) e.teamName = "Team name needs at least 3 characters";
  if (f.captain.trim().length < 2) e.captain = solo ? "Enter your gamer handle" : "Enter the captain's handle";
  if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email so we can send check-in details";
  if (!f.rules) e.rules = "Accept the rules to register";
  return e;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }): JSX.Element {
  return (
    <div>
      <label htmlFor={id} className="label text-mute">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-status-held" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = (error?: string) =>
  cn(
    "h-12 w-full rounded-input border bg-void/70 px-4 text-sm text-ink outline-none transition-colors placeholder:text-mute/60 focus:border-volt",
    error ? "border-status-held" : "border-line",
  );

function RegisterForm({ tournament, onDone }: { tournament: Tournament; onDone: () => void }): JSX.Element {
  const solo = tournament.format === "1v1";
  const baseRoster = ROSTER_SIZE[tournament.format];
  const [fields, setFields] = useState<Fields>({ teamName: "", captain: "", email: "", rosterSize: baseRoster, rules: false });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState<Registration | null>(null);
  const register = useEsportsStore((s) => s.register);
  const toast = useUiStore((s) => s.toast);
  const play = useSound();

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    const next = { ...fields, [key]: value };
    setFields(next);
    if (touched) setErrors(validate(next, solo));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const found = validate(fields, solo);
    setErrors(found);
    if (Object.keys(found).length) {
      play("error");
      const first = Object.keys(found)[0];
      document.getElementById(`reg-${first}`)?.focus();
      return;
    }
    const result = register({
      tournamentId: tournament.id,
      teamName: solo ? fields.captain.trim() : fields.teamName.trim(),
      captain: fields.captain.trim(),
      email: fields.email.trim(),
      rosterSize: fields.rosterSize,
    });
    if (!result.ok) {
      play("error");
      setErrors({
        form:
          result.reason === "full"
            ? "This bracket just filled up."
            : result.reason === "duplicate"
              ? "You're already registered for this event."
              : "This event is no longer available.",
      });
      return;
    }
    play("success");
    toast({ tone: "success", title: `Registered for ${tournament.name}`, body: `Confirmation ${result.registration.code}` });
    setDone(result.registration);
  };

  if (done) {
    return (
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto size-12 text-volt" aria-hidden="true" />
        <p className="mt-4 text-h3 font-bold">You&apos;re in.</p>
        <p className="mt-2 text-sm text-mute">
          {done.teamName} is locked into {tournament.name} on {formatDay(tournament.startsAt)}. Check-in opens 60 minutes before
          the first match.
        </p>
        <p className="mt-6 label text-mute">Confirmation code</p>
        <p className="mt-2 font-mono text-4xl font-semibold tracking-[0.3em] text-volt" data-autofocus tabIndex={-1}>
          {done.code}
        </p>
        <button
          type="button"
          onClick={onDone}
          className="mt-8 h-12 w-full rounded-full border border-line font-semibold transition-colors hover:border-volt hover:text-volt"
        >
          Done
        </button>
      </div>
    );
  }

  const rosterOptions = solo ? [1] : [baseRoster, baseRoster + 1];

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <p className="rounded-input border border-line bg-void/50 px-4 py-3 font-mono text-xs text-mute">
        {tournament.game} {tournament.format} · {formatDay(tournament.startsAt)} · entry {formatINR(tournament.entryFee)} paid at
        check-in
      </p>
      {!solo ? (
        <Field id="reg-teamName" label="Team name" error={errors.teamName}>
          <input
            id="reg-teamName"
            className={inputClass(errors.teamName)}
            value={fields.teamName}
            onChange={(e) => set("teamName", e.target.value)}
            autoComplete="organization"
            placeholder="Night Owls"
            aria-invalid={Boolean(errors.teamName)}
            aria-describedby={errors.teamName ? "reg-teamName-error" : undefined}
            data-autofocus
          />
        </Field>
      ) : null}
      <Field id="reg-captain" label={solo ? "Gamer handle" : "Captain handle"} error={errors.captain}>
        <input
          id="reg-captain"
          className={inputClass(errors.captain)}
          value={fields.captain}
          onChange={(e) => set("captain", e.target.value)}
          autoComplete="nickname"
          placeholder="VXLT"
          aria-invalid={Boolean(errors.captain)}
          aria-describedby={errors.captain ? "reg-captain-error" : undefined}
          {...(solo ? { "data-autofocus": true } : {})}
        />
      </Field>
      <Field id="reg-email" label="Email" error={errors.email}>
        <input
          id="reg-email"
          type="email"
          inputMode="email"
          className={inputClass(errors.email)}
          value={fields.email}
          onChange={(e) => set("email", e.target.value)}
          autoComplete="email"
          placeholder="you@team.gg"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "reg-email-error" : undefined}
        />
      </Field>
      <Field id="reg-rosterSize" label="Roster size">
        <select
          id="reg-rosterSize"
          className={cn(inputClass(), "appearance-none")}
          value={fields.rosterSize}
          onChange={(e) => set("rosterSize", Number(e.target.value))}
          disabled={solo}
        >
          {rosterOptions.map((n) => (
            <option key={n} value={n} className="bg-carbon">
              {solo ? "1 player" : n === baseRoster ? `${n} players` : `${n} players (incl. 1 sub)`}
            </option>
          ))}
        </select>
      </Field>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            id="reg-rules"
            type="checkbox"
            checked={fields.rules}
            onChange={(e) => set("rules", e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-[var(--color-volt)]"
            aria-invalid={Boolean(errors.rules)}
            aria-describedby={errors.rules ? "reg-rules-error" : undefined}
          />
          <span className="text-mute">
            I accept the event rules: no cheats or macros, players arrive 60 minutes early, and admins&apos; rulings are final.
          </span>
        </label>
        {errors.rules ? (
          <p id="reg-rules-error" className="mt-1.5 text-xs text-status-held" role="alert">
            {errors.rules}
          </p>
        ) : null}
      </div>
      {errors.form ? (
        <p className="rounded-input border border-status-held/50 px-4 py-3 text-sm text-status-held" role="alert">
          {errors.form}
        </p>
      ) : null}
      <button
        type="submit"
        className="h-12 w-full rounded-full bg-volt font-semibold text-void shadow-volt transition-colors hover:bg-ink"
      >
        Lock in registration
      </button>
    </form>
  );
}

/** Sign-up modal: inline validation, register() fills a slot, success view shows the confirmation code. */
export function RegisterModal({ tournamentId, onClose }: { tournamentId: string | null; onClose: () => void }): JSX.Element {
  const live = TOURNAMENTS.find((t) => t.id === tournamentId);
  // Keep the last event while the modal animates out.
  const [shown, setShown] = useState<Tournament | undefined>(live);
  if (live && live !== shown) setShown(live);
  return (
    <Modal open={Boolean(live)} onClose={onClose} eyebrow={shown ? `${shown.game} · ${shown.format}` : "Register"} title={shown ? shown.name : "Register"}>
      {shown ? <RegisterForm key={shown.id} tournament={shown} onDone={onClose} /> : null}
    </Modal>
  );
}
