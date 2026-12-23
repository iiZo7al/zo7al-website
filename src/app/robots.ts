import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/admin/", "/api/account/"] },
    sitemap: "https://zo7al.is-a.dev/sitemap.xml",
  };
}
