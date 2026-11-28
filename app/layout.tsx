import type { Metadata, Viewport } from "next";
import { Figtree, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { sceneThemeCss } from "@/lib/theme-css";
import { timeBootScript } from "@/lib/time-of-day";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const sans = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Ryan Chian",
  description: "Ryan Chian, Artificial Intelligence for Business at USC Marshall and Viterbi.",
};

export const viewport: Viewport = {
  themeColor: "#1B2865",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-time is set by the boot script before paint, so React must not complain that it differs
    <html lang="en" className={`${serif.variable} ${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: timeBootScript() }} />
        <style dangerouslySetInnerHTML={{ __html: sceneThemeCss() }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
