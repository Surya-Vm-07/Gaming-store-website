import type { JSX } from "react";
import Link from "next/link";
import { AtSign, MapPin, MessageCircle, Phone, Radio, Video } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS, VENUE } from "@/data/nav";

const SOCIALS = [
  { label: "Community chat", href: "https://example.com/nexus-arena/chat", icon: MessageCircle },
  { label: "Live streams", href: "https://example.com/nexus-arena/live", icon: Radio },
  { label: "Clips and highlights", href: "https://example.com/nexus-arena/clips", icon: Video },
  { label: "Email", href: `mailto:${VENUE.email}`, icon: AtSign },
] as const;

/** Address, hours, socials, sitemap and a mono build stamp. Static server component. */
export function Footer(): JSX.Element {
  return (
    <footer className="relative overflow-x-clip border-t border-line bg-carbon">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div className="space-y-5">
          <Logo />
          <p className="max-w-sm text-mute">
            A 60-rig esports arena and hardware store. Book a station, kit out your setup, enter a bracket.
          </p>
          <ul className="flex gap-2">
            {SOCIALS.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  data-cursor="snap"
                  className="grid size-10 place-items-center rounded-full border border-line text-mute transition-colors hover:border-volt/60 hover:text-volt"
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="label text-mute">Visit</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-volt" aria-hidden="true" />
              <span>{VENUE.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-volt" aria-hidden="true" />
              <a href={`tel:${VENUE.phone.replace(/\s/g, "")}`} className="hover:text-volt">
                {VENUE.phone}
              </a>
            </li>
            <li className="font-mono text-xs text-volt">{VENUE.hours}</li>
          </ul>
        </div>

        <nav aria-label="Footer">
          <h2 className="label text-mute">Sitemap</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ink/90 transition-colors hover:text-volt">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-5 font-mono text-[11px] tracking-wider text-mute uppercase sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Nexus Arena · Demo data, prices in INR</span>
          <span>Build NX-2026.12 · Next 16.5 · R3F 9.8</span>
        </div>
      </div>
    </footer>
  );
}
