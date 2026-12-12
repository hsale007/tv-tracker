import { Outlet, useLocation } from "react-router";
import { useEffect } from "react";
import { HistorySidebarProvider } from "./contexts/HistorySidebarContext.jsx";
import HistorySidebar from "./components/history/HistorySidebar.jsx";
import { useTheme } from "./contexts/ThemeContext.jsx";
import Header from "./components/header/Header.jsx";
import { UserLibraryProvider } from "./contexts/UserLibraryProvider.jsx";

export default function AppLayout() {
  const location = useLocation();
  const { theme } = useTheme();

  useEffect(() => {
    if (location.state?.scrollToTop) {
      window.scrollTo(0, 0);
      window.history.replaceState({ ...window.history.state, usr: null }, "");
    }
  }, [location]);

  return (
    <>
      <div
        className={`relative flex flex-col min-h-screen bg-background ${theme} app`}
      >
        {/* <Header /> */}
        <UserLibraryProvider>
          <HistorySidebarProvider>
            <main className="flex flex-col flex-1 px-5 pt-4 pb-6 items-center z-10">
              <Outlet />
            </main>
            <HistorySidebar />
          </HistorySidebarProvider>
        </UserLibraryProvider>
      </div>
    </>
  );
}
