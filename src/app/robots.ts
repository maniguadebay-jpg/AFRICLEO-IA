import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getConfiguredSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  let base = getConfiguredSiteUrl();
  if (base === "http://localhost:3000") {
    const hdrs = await headers();
    const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
    const proto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "http";
    if (host) base = `${proto}://${host}`;
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/app", "/api"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}