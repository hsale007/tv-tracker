import { Outlet, ScrollRestoration } from "react-router";
import { HistorySidebarProvider } from "./contexts/historySidebar/HistorySidebarProvider.jsx";
import HistorySidebar from "./components/history/HistorySidebar.jsx";
import { UserLibraryProvider } from "./contexts/userLibrary/UserLibraryProvider.jsx";
import DesktopHeader from "./components/header/DesktopHeader.jsx";
import MobileHeader from "./components/header/MobileHeader.jsx";
import MobileBottomNav from "./components/header/navbar/MobileBottomNav.jsx";

export default function AppLayout() {
  return (
    <div
      className={`relative flex flex-col min-h-screen bg-background app pb-[calc(var(--mobile-nav-height)+1rem)] md:pb-0`}
    >
      <div className="hidden md:block sticky top-0 z-40 bg-background">
        <DesktopHeader />
      </div>
      <div className="block md:hidden">
        <MobileHeader />
      </div>
      <UserLibraryProvider>
        <HistorySidebarProvider>
          <main className="flex flex-col flex-1 px-5 pt-4 pb-6 items-center z-10">
            <Outlet />
          </main>
          <HistorySidebar />
        </HistorySidebarProvider>
      </UserLibraryProvider>
      <div className="block md:hidden">
        <MobileBottomNav />
      </div>
      <ScrollRestoration />
    </div>
  );
}
