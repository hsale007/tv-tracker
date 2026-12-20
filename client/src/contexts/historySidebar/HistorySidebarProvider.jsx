import { useState } from "react";
import { HistorySidebarContext } from "./HistorySidebarContext.js";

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
