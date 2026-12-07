import { createContext, useState, useContext } from "react";

export const HistorySidebarContext = createContext(null);

export function HistorySidebarProvider({ children }) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);

  return (
    <HistorySidebarContext.Provider
      value={{ historySidebarTarget, setHistorySidebarTarget }}
    >
      {children}
    </HistorySidebarContext.Provider>
  );
}

export function useHistorySidebar() {
  const context = useContext(HistorySidebarContext);

  if (context === null) {
    throw new Error("not in HistoryProvider, cant use context");
  }
  return context;
}
