import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addListItem, removeListItem } from "../../api/toggleUserList";
import { errorToast, successToast } from "../../helpers/toast";
import { useRequireAuth } from "../useUserAuth";
import { FaTrash } from "react-icons/fa";

function useAddListItem() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addListItem,
    onSuccess: (response, variables) => {
      const { listSlug } = variables;
      const selectedItem = response.data?.item;
      if (!selectedItem) return errorToast(`Unable to add item to ${listSlug}`);

      let listTitle;

      queryClient.setQueryData(["user", "lists"], (prevLists) => {
        const userLists = prevLists?.data?.userLists;
        if (!userLists) return prevLists;
        const newLists = userLists.map((list) => {
          if (list.id === selectedItem.listId) {
            listTitle = list.title;
            return { ...list, listItems: [selectedItem, ...list.listItems] };
          }
          return list;
        });
        return {
          ...prevLists,
          data: { ...prevLists.data, userLists: newLists },
        };
      });

      queryClient.setQueryData(["user", "list", listSlug], (prevList) => {
        const pages = prevList?.pages;
        if (!pages) return prevList;
        const newPages = [...pages];
        newPages[0].data.list.listItems.unshift(selectedItem);
        return {
          ...prevList,
          pages: newPages,
        };
      });

      successToast(`Added to ${listTitle.toLowerCase()}`);
      // queryClient.invalidateQueries(["user", "list", selectedItem.listSlug]);
    },
    onError: (error) => {
      if (error.code && error.message) {
        errorToast({ message: error.message });
        return;
      }
      errorToast({ message: "Could not add to list" });
    },
    meta: { errorMessage: "Error modifying list" },
  });

  return { mutate, isPending, error, isError };
}

function useRemoveListItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeListItem,
    onSuccess: (_response, variables) => {
      const { listItemId, listSlug } = variables;

      let listTitle;

      queryClient.setQueryData(["user", "lists"], (prevLists) => {
        const userLists = prevLists?.data?.userLists;
        if (!userLists) return;
        const newLists = userLists.map((list) => {
          if (list.slug === listSlug) {
            listTitle = list.title;
            return {
              ...list,
              listItems: list.listItems.filter(
                (item) => item.id !== listItemId,
              ),
            };
          }
          return list;
        });
        return {
          ...prevLists,
          data: { ...prevLists.data, userLists: newLists },
        };
      });

      queryClient.setQueryData(["user", "list", listSlug], (prevList) => {
        const pages = prevList?.pages;
        if (!pages) return prevList;
        const newPages = pages.map((page) => ({
          ...page,
          data: {
            ...page.data,
            list: {
              ...page.data.list,
              listItems: page.data.list.listItems.filter(
                (item) => item.id !== listItemId,
              ),
            },
          },
        }));
        return {
          ...prevList,
          pages: newPages,
        };
      });

      successToast(`Removed from ${listTitle.toLowerCase()}`, FaTrash);
    },
    onError: (error) => {
      if (error.code && error.message) {
        errorToast({ message: error.message });
        return;
      }
      errorToast({ message: "Could not remove from list" });
    },
    meta: { errorMessage: "Error modifying list" },
  });
}

export default function useListItemToggleHandler({ mediaType, tmdbId }) {
  const requireAuth = useRequireAuth();
  const { isPending: isAdding, mutate: addListItem } = useAddListItem();
  const { isPending: isRemoving, mutate: removeListItem } = useRemoveListItem();

  const handleListItemToggle = ({ isInList, listSlug, listItemId }) => {
    if (requireAuth()) return;
    if (isInList)
      removeListItem({
        listItemId,
        listSlug,
      });
    else
      addListItem({
        mediaType,
        tmdbId,
        isInList,
        listSlug,
      });
  };

  return {
    handleListItemToggle,
    isPending: isAdding || isRemoving,
  };
}
