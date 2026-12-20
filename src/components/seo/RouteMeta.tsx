import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { findSeoRoute, seoRegistry } from "@/lib/seo-registry";
import { shouldNoIndex } from "@/lib/seo-indexing";

const SITE = (
  (import.meta.env.VITE_APP_URL as string | undefined) || seoRegistry.site
).replace(/\/+$/, "");

export function RouteMeta() {
  const { pathname } = useLocation();
  const matched = findSeoRoute(pathname);
  const meta = matched ?? seoRegistry.fallback;
  const noIndex = shouldNoIndex(pathname);
  const canonical = `${SITE}${pathname === "/" ? "/" : pathname.replace(/\/+$/, "")}`;

  return (
    <Helmet>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow"} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
    </Helmet>
  );
}
