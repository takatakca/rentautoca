import registryJson from "../../seo-route-registry.json";

export type SeoRouteRecord = {
  pattern: string;
  title: string;
  description: string;
  indexable: boolean;
  sitemap: boolean;
};

type SeoRegistry = {
  site: string;
  fallback: { title: string; description: string };
  routes: SeoRouteRecord[];
};

export const seoRegistry = registryJson as SeoRegistry;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function routePatternToRegExp(pattern: string) {
  if (pattern === "/") return /^\/$/;
  const segments = pattern.split("/").map((segment) =>
    segment.startsWith(":") ? "[^/]+" : escapeRegExp(segment),
  );
  return new RegExp(`^${segments.join("/")}/?$`, "i");
}

export function findSeoRoute(pathname: string): SeoRouteRecord | undefined {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return seoRegistry.routes.find((route) => routePatternToRegExp(route.pattern).test(normalized));
}
