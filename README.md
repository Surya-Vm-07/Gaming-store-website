# NEXUS ARENA

Esports arena, pro shop and tournament hub for a fictional 60-rig gaming venue in Bengaluru. You can book a station on a live floor plan, buy hardware, and register a team for a bracket. Everything runs client-side and persists in `localStorage`. There is no backend.

## Routes

| Route      | What it does                                                                                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`        | WebGL hero core, live stats, zone previews, featured gear, next tournament, leaderboard marquee                                                                                   |
| `/arena`   | SVG floor plan of 60 stations across Pro FPS / VIP Pods / Console Lounge. Hover for specs, click a free rig to book (duration, start time, add-ons, GST quote). Bookings survive a reload |
| `/store`   | 16 products with category tabs (`?cat=`), sorting, a tilt card grid, a drag-to-rotate 3D GPU spotlight, and a cart drawer with free shipping over ₹10,000 and reserve-for-pickup |
| `/esports` | Four tournaments with derived status, slot bars, animated prize pools, expandable QF→SF→F brackets and validated team registration (one per event)                               |

## Stack

- **Next.js 16.5** App Router on Turbopack, with `cacheComponents` and `partialPrefetching`. All routes prerender as static
- **React 19.3**, **TypeScript 5.9** (strict, `noUncheckedIndexedAccess`)
- **Tailwind CSS 4.3**: CSS-first `@theme` tokens in `src/app/globals.css`, loaded through `@tailwindcss/turbopack`
- **motion** for UI animation, **lenis** for smooth scroll
- **three** + **@react-three/fiber** + **drei** for the hero core and GPU showcase
- **zustand** for state (arena, cart, esports, UI), persisted with `skipHydration` and rehydrated after first paint
- **lucide-react** for icons

## Getting started

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. For a production check:

```bash
npm run build && npm start
```

```bash
npm run lint
```

Set `NEXT_PUBLIC_SITE_URL` in production so Open Graph URLs resolve.

## Project layout

```
src/
  app/          routes, layout, globals.css, icon, OG image, 404
  components/
    arena/      floor plan, station nodes, booking drawer, my bookings
    store/      product grid/cards, spotlight, cart drawer
    esports/    tournament cards, bracket, register modal, marquees
    home/       landing sections
    three/      R3F scenes and the static fallback
    ui/         shared primitives (Drawer, Modal, Toaster, SegmentedTabs…)
    layout/     navbar, mobile menu, footer
    providers/  app providers, smooth scroll
  data/         zones, stations, products, tournaments, leaderboard
  hooks/        media queries, overlay (focus trap), countdown, tilt, WebGL tier
  lib/          pricing (GST 18%), formatting (en-IN, Asia/Kolkata), audio, motion presets
  store/        zustand stores
  types/
```

## Behaviour notes

- **Hydration.** Persisted stores rehydrate from a `StoreHydrator` rendered as the first child of `AppProviders`. Effects run depth-first, so no sibling can write defaults over saved state first.
- **3D.** `useWebGLTier` probes `failIfMajorPerformanceCaveat` and the renderer string. Live scenes mount only on a hardware GPU. Software-rendered or no-WebGL machines get a static SVG poster or product art instead of a pinned main thread.
- **Sound.** Interface sounds are synthesized with Web Audio (tick, select, success, error). They are off by default, toggled in the navbar, and the setting persists. The audio context is never built before a user gesture.
- **Accessibility.** There is a skip link and visible focus rings. Drawers and modals trap focus, close on Esc and return focus to their opener, SVG stations included. Floor-plan stations are keyboard operable. Reduced motion is honoured across CSS, motion and the 3D scenes.
- **Responsive.** No horizontal overflow from 320px to 1440px on any route. The bracket scrolls inside its card on small screens.

## Quality bar (last verified)

- `next build` and `eslint` pass clean, with no `any`, `@ts-ignore` or TODOs
- Lighthouse mobile, local `next start`: accessibility, best practices and SEO all 100. Performance is 76 on home, 81 on store, 83 on arena and 82 on esports, with CLS 0 everywhere

All brands, products, players and teams are fictional.
