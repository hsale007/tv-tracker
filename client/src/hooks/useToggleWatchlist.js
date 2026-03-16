import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleUserList } from "../api/toggleUserList";

export default function useToggleWatchlist() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: toggleUserList,
    onSuccess: (data) => {
      queryClient.setQueryData(["user", "lists"], (userLists) => {
        const listItem = data.data[0]["listItem"];
        const newLists = userLists.map((list) => {
          if (list.id === listItem.listId)
            return { ...list, listItems: [...list["listItems"], listItem] };
          else return list;
        });
        return { data: newLists };
      });
    },
  });

  return { mutate, isPending, error, isError };
}
