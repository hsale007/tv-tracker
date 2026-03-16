import { createContext, useState } from "react";

export const UserListsContext = createContext(null);

export function UserListsProvider({ children }) {
  const [userLists, setUserLists] = useState(null);
  return (
    <UserListsContext.Provider value={{ userLists, setUserLists }}>
      {children}
    </UserListsContext.Provider>
  );
}
