import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleUserList } from "../api/toggleUserList";
import { successToast } from "../helpers/toast";

export default function useToggleWatchlist() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: toggleUserList,
    onSuccess: (data) => {
      queryClient.setQueryData(["user", "lists"], (prevLists) => {
        const listItem = data?.data?.data[0];
        const method = data?.method;
        if (!listItem || !method) return prevLists;
        const newLists = prevLists.data.map((list) => {
          if (list.id === listItem.listId) {
            if (method === "POST") {
              successToast(`Added to ${list.title.toLowerCase()}`);
              return {
                ...list,
                listItems: [...list["listItems"], listItem],
              };
            } else if (method === "DELETE") {
              successToast(`Removed from ${list.title.toLowerCase()}`, "🗑");
              return {
                ...list,
                listItems: list["listItems"].filter(
                  (item) => item.id !== listItem.id,
                ),
              };
            }
          } else return list;
        });
        return { data: newLists };
      });
    },
  });

  return { mutate, isPending, error, isError };
}
