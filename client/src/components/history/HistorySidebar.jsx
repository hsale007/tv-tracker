import { useState } from "react";
import Sidebar from "../shared/Sidebar";

export default function HistorySidebar({
  title,
  watchHistory,
  historySidebarTarget,
  setHistorySidebarTarget,
}) {
  return (
    <Sidebar
      isOpen={historySidebarTarget !== null}
      onClose={() => setHistorySidebarTarget(null)}
      side="right"
    />
  );
}
