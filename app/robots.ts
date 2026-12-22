import type { MetadataRoute } from "next";

/** Keep admin and API routes out of search indexes (Slice 12). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
  };
}