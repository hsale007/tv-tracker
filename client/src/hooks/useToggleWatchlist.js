import { useMutation } from "@tanstack/react-query";
import { addToWatchlist } from "../api/addToUserList";

export default function useToggleWatchlist() {
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addToWatchlist,
  });
  return { mutate, isPending, error, isError };
}
