import { findSeoRoute } from "./seo-registry";

/**
 * SEO indexing is fail-closed: only a route explicitly marked indexable in the
 * shared registry may emit index/follow. Unknown, account, booking and
 * personalized routes remain noindex. This is SEO hygiene, not access control.
 */
export function shouldNoIndex(pathname: string): boolean {
  const route = findSeoRoute(pathname);
  return !route?.indexable;
}
