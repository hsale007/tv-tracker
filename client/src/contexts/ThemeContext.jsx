import { createContext, useContext, useEffect, useState } from "react";
import resolveTheme from "../utils/resolveTheme";
import { UserSettingsContext } from "./UserSettings";

export const ThemeContext = createContext();

export function ThemeProvider({ children, initalTheme = "system" }) {
  const [theme, setTheme] = useState(initalTheme);
  const { userSettings } = useContext(UserSettingsContext);
  const resolvedTheme = resolveTheme(theme);
  useEffect(() => {
    let theme = "system";
    let saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
    setTheme(userSettings?.theme || theme);
  }, [userSettings?.theme]);

  useEffect(() => {
    document
      .querySelector("div.app")
      .classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme:dark)");

    const handler = () => {
      const newTheme = resolveTheme("system");
      document
        .querySelector("div.app")
        .classList.toggle("dark", newTheme === "dark");
    };

    media.addEventListener("change", handler);

    return () => media.removeEventListener("change", handler);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
