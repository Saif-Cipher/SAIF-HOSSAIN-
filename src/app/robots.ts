import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects/"],
      },
    ],
    sitemap: "https://saifportfoliome.vercel.app/sitemap.xml",
    host: "https://saifportfoliome.vercel.app",
  };
}
