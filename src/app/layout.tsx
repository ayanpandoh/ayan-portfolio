import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Geist_Mono, Geist, Funnel_Display, Funnel_Sans, Onest } from "next/font/google";
import "./globals.css";
import "./demos.css";

const sans = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const funnelDisplay = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display", display: "swap" });
const funnelSans = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  title: "Ayan Pandoh",
  description:
    "Software engineer focused on full-stack development, cloud infrastructure and scalable systems. Computer Science and Finance at Rutgers.",
};

export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${geist.variable} ${funnelDisplay.variable} ${funnelSans.variable} ${onest.variable}`}>
      <body>{children}</body>
    </html>
  );
}
