import { createContext, useContext, useState } from "react";
import useUserAuth from "../hooks/useUserAuth";
import { useUpdateUserSettings } from "../hooks/useMutateUser";

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const { data: user } = useUserAuth();
  const userSettings = useUpdateUserSettings();

  const [guestTheme, setGuestTheme] = useState(
    () => localStorage.getItem("guest-theme") ?? "dark",
  );

  console.log(user);

  const theme =
    (user ? user.data.user.userSettings.theme : guestTheme) ?? "dark";

  function handleThemeToggle() {
    console.log("in here: ", { theme });
    const newTheme = theme === "dark" ? "light" : "dark";
    if (user) {
      localStorage.setItem(`${user.data.user.id}-theme`, newTheme);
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

export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error("this is not supposed to be happening");
  }
  return context;
}
