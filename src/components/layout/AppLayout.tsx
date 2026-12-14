import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { MobileBottomNav } from "./MobileBottomNav";
import { PublicFooter } from "./PublicFooter";
import { ConciergeLauncher } from "@/components/concierge/ConciergeLauncher";

export function AppLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => {
      setAnnouncement(`Page loaded: ${document.title}`);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col">
      <a
        href="#main-content"
        className="sr-only fixed left-3 top-3 z-[100] rounded-md bg-background px-4 py-3 text-foreground shadow-lg focus:not-sr-only"
      >
        Skip to main content
      </a>
      <AppHeader />
      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        <Outlet />
      </main>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      <PublicFooter />
      <ConciergeLauncher />
      <MobileBottomNav />
    </div>
  );
}
