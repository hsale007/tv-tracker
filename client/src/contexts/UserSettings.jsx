import { createContext, useState } from "react";

export const UserSettingsContext = createContext(null);

export function UserSettingsProvider({ children }) {
  const [userSettings, setUserSettings] = useState(null);
  return (
    <UserSettingsContext.Provider value={{ userSettings, setUserSettings }}>
      {children}
    </UserSettingsContext.Provider>
  );
}
