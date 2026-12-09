import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/navbar/Navbar.jsx";
import { useContext, useEffect } from "react";
import { HistorySidebarProvider } from "./contexts/HistorySidebarContext.jsx";
import HistorySidebar from "./components/history/HistorySidebar.jsx";
import { ThemeContext, useTheme } from "./contexts/ThemeContext.jsx";

function App() {
  const location = useLocation();

  const { theme } = useTheme();

  console.log({ theme });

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
        <Navbar />
        <Toaster position="bottom-right" reverseOrder={false} />

        <HistorySidebarProvider>
          <main className="flex flex-col flex-1 px-5 pt-4 pb-6 items-center z-10">
            <Outlet />
          </main>
          <HistorySidebar />
        </HistorySidebarProvider>
      </div>
    </>
  );
}

export default App;
