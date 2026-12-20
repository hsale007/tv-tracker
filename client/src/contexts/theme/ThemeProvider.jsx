import useUserAuth from "../../hooks/useUserAuth";
import { useUpdateUserSettings } from "../../hooks/useMutateUser";
import { useLayoutEffect } from "react";
import { useState } from "react";
import { ThemeContext } from "./ThemeContext.js";

export function ThemeProvider({ children }) {
  const userAuth = useUserAuth();
  const userSettings = useUpdateUserSettings();
  const user = userAuth.data?.data?.user;

  const [guestTheme, setGuestTheme] = useState(
    () => localStorage.getItem("guest-theme") ?? "dark",
  );

  const theme = (user ? user.userSettings.theme : guestTheme) ?? "dark";

  useLayoutEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
  }, [theme]);

  function handleThemeToggle() {
    const newTheme = theme === "dark" ? "light" : "dark";
    if (user) {
      localStorage.setItem(`${user.id}-theme`, newTheme);
      userSettings.mutate({ theme: newTheme });
    } else {
      localStorage.setItem("guest-theme", newTheme);
      setGuestTheme(newTheme);
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, handleThemeToggle }}>
      {children}
    </ThemeContext.Provider>
  );
}
