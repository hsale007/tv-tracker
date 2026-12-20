import { useContext } from "react";
import { HistorySidebarContext } from "./HistorySidebarContext.js";

export function useHistorySidebar() {
  const context = useContext(HistorySidebarContext);

  if (context === null) {
    throw new Error("not in HistoryProvider, cant use context");
  }
  return context;
}
