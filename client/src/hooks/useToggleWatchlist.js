import { useMutation } from "@tanstack/react-query";
import { addToWatchlist } from "../api/addToUserList";
import { useContext } from "react";
import { UserListsContext } from "../contexts/UserListsContext";

export default function useToggleWatchlist() {
  const { setUserLists } = useContext(UserListsContext);
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addToWatchlist,
    onSuccess: () => {
      console.log("in success");
      setUserLists((prev) => {
        console.log(prev);
        return prev;
      });
    },
  });

  return { mutate, isPending, error, isError };
}
