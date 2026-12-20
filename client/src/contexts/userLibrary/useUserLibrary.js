import { useContext } from "react";
import { UserLibraryContext } from "./UserLibraryContext";

export function useUserLibrary() {
  const context = useContext(UserLibraryContext);
  if (context == null) {
    throw new Error("this is not supposed to be happening");
  }
  return context;
}
