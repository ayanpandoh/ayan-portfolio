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
    { source: "/resume", destination: "/Ayan_Pandoh.pdf", permanent: false },
  ],
};

export default config;
