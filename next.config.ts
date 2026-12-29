import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // These were separate pages; they are now sections of the home page.
  redirects: async () => [
    ...["work", "experience", "about", "contact"].map((id) => ({
      source: "/" + id,
      destination: "/#" + id,
      permanent: false,
    })),
    // Earlier design drafts, kept in the source but no longer pages of their own.
    ...["/a", "/b", "/c", "/showcase", "/archive/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    })),
    { source: "/resume", destination: "/Ayan_Pandoh.pdf", permanent: false },
  ],
};

export default config;
