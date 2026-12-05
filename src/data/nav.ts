import type { NavLink } from "@/types/ui";

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/arena", label: "Arena" },
  { href: "/store", label: "Store" },
  { href: "/esports", label: "Esports" },
];

export const VENUE = {
  name: "NEXUS ARENA",
  address: "Level 3, Forge Tower, 100 Ft Road, Indiranagar, Bengaluru 560038",
  shortAddress: "Indiranagar, Bengaluru",
  hours: "Open 24/7 · 365",
  phone: "+91 80 4000 0360",
  email: "hello@nexusarena.gg",
} as const;
