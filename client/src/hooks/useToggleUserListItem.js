import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleUserList } from "../api/toggleUserList";
import { loginToast, successToast } from "../helpers/toast";
import { useLocation } from "react-router";
import useAuth from "./useAuth";

function useListItemToggle() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: toggleUserList,
    onSuccess: (data) => {
      const selectedItem = data?.data?.data[0];
      const method = data?.method;
      const updateList = (list) => {
        if (method === "POST") {
          successToast(`Added to ${list.title.toLowerCase()}`);
          return {
            ...list,
            listItems: [...list["listItems"], selectedItem],
          };
        } else if (method === "DELETE") {
          successToast(`Removed from ${list.title.toLowerCase()}`, "🗑");
          return {
            ...list,
            listItems: list["listItems"].filter(
              (item) => item.id !== selectedItem.id,
            ),
          };
        }
      };
      queryClient.setQueryData(["user", "lists"], (prevLists) => {
        if (!selectedItem || !method || !prevLists) return prevLists;
        const { userLists } = prevLists.data.userLists;
        if (!userLists) return prevLists;
        const newLists = userLists.map((list) => {
          if (list.id === selectedItem.listId) return updateList(list);
          else return list;
        });
        return { data: newLists };
      });
      queryClient.invalidateQueries(["user", "list", selectedItem.listSlug]);
    },
  });

  return { mutate, isPending, error, isError };
}

export default function useListItemToggleHandler({ type, tmdbId }) {
  const userAuth = useAuth();
  const { isPending, mutate, isError, error } = useListItemToggle();
  const location = useLocation();

  const handleListItemToggle = ({ inList, slug }) => {
    if (!userAuth.data?.data) {
      loginToast(location);
      return null;
    }
    mutate({
      type,
      tmdbId,
      inList,
      slug,
    });
  };

  return { handleListItemToggle, isPending, isError, error };
}
