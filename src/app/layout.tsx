import type { Metadata, Viewport } from "next";
import { brand } from "@/lib/brand";
import "./globals.css";
import "./demos.css";

const title = "Ayan Pandoh · Software Engineer";
const description =
  "AI systems, computer vision and backend engineering. Computer Science and Finance at Rutgers, previously at Knowt and Blockhouse Capital. Looking for Summer 2027 internships.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ayanpandoh.com"),
  title,
  description,
  authors: [{ name: brand.name, url: "https://ayanpandoh.com" }],
  openGraph: { type: "website", siteName: brand.name, title, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/hanken.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
