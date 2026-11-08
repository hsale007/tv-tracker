import { useMutation } from "@tanstack/react-query";
import { addMediaToHistory } from "../api/userHistory";

function useAddMediaToHistory() {
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (data) => {
      console.log("in here");
    },
  });

  return { mutate, isPending, error, isError };
}

export { useAddMediaToHistory };
