import { Outlet } from "react-router-dom";
import { GlobalPreferences } from "@/components/GlobalPreferences";
import { SignupInvitation } from "@/components/SignupInvitation";
import { AppHeader } from "./AppHeader";
import { MobileBottomNav } from "./MobileBottomNav";
import { PublicFooter } from "./PublicFooter";
import { ConciergeLauncher } from "@/components/concierge/ConciergeLauncher";

export function AppLayout() {
  return (
    <div className="min-h-dvh flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-lg focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>
      <GlobalPreferences />
      <SignupInvitation />
      <AppHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
      <ConciergeLauncher />
      <MobileBottomNav />
    </div>
  );
}
