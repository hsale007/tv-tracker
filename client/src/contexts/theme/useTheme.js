import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";

export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error("this is not supposed to be happening");
  }
  return context;
}
