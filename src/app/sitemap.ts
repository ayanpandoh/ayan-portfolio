import type { MetadataRoute } from "next";
import { portfolioOrder } from "@/lib/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...portfolioOrder.map((w) => "/work/" + w.slug)].map((path) => ({
    url: "https://ayanpandoh.com" + path,
  }));
}
