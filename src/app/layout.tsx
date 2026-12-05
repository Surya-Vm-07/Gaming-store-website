import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "NEXUS ARENA · Play at the apex",
    template: "%s · NEXUS ARENA",
  },
  description:
    "A 60-rig esports arena in Bengaluru. Book a 360Hz station, shop flagship hardware and enter weekly tournaments.",
  applicationName: "NEXUS ARENA",
  openGraph: {
    type: "website",
    siteName: "NEXUS ARENA",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060A",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${mono.variable}`}>
      <body className="min-h-svh">
        <a
          href="#main"
          className="fixed top-3 left-3 z-[90] -translate-y-20 rounded-full bg-volt px-4 py-2 text-sm font-semibold text-void focus:translate-y-0"
        >
          Skip to content
        </a>
        <AppProviders>
          <Navbar />
          <main id="main" className="relative">
            {children}
          </main>
          <Footer />
        </AppProviders>
        <div className="noise" aria-hidden="true" />
      </body>
    </html>
  );
}
