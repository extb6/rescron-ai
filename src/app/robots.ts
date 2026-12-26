import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/app", "/app/", "/api/", "/login", "/register", "/verify-email", "/forgot-password", "/reset-password"],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/about", "/features", "/plans", "/faqs", "/blog"],
        disallow: ["/admin", "/app", "/api"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
