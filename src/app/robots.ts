import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects/"],
      },
    ],
    sitemap: "https://saifhossain.podu.dev/sitemap.xml",
    host: "https://saifhossain.podu.dev",
  };
}
