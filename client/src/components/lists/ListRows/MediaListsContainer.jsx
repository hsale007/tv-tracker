import { useState, useEffect } from "react";
import MediaListRow from "./MediaListRow";
import { errorToast } from "../../../helpers/toast";
import { useMemo } from "react";
import MediaListsLayout from "./MediaListsLayout";

export default function MediaListsContainer({
  localStorageKey,
  lists,
  getLink,
}) {
  const [listOrder, setListOrder] = useState(() =>
    lists.map((list) => list.slug),
  );

  const map = useMemo(() => {
    return new Map(lists.map((list) => [list.slug, list]));
  }, [lists]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!localStorageKey) return;
    try {
      const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
      const savedOrder = [
        ...new Set([...(storage.order ?? []), ...map.keys()]),
      ];

      localStorage.setItem(
        localStorageKey,
        JSON.stringify({ ...storage, order: savedOrder }),
      );
      setListOrder(savedOrder);
    } catch (error) {
      console.error("Failed to save items to local storage: ", error);
      errorToast("Failed to save list order locally");
      setListOrder([...map.keys()]);
    }
  }, [localStorageKey, lists, map]);
  /* eslint-disable react-hooks/set-state-in-effect */

  function updateRowOrder(action, updateSlug) {
    const newOrder = [...listOrder];
    if (action === "up") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex <= 0) return;
      [newOrder[findIndex], newOrder[findIndex - 1]] = [
        newOrder[findIndex - 1],
        newOrder[findIndex],
      ];
    }
    if (action === "down") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex >= listOrder.length || findIndex === -1) return;
      [newOrder[findIndex], newOrder[findIndex + 1]] = [
        newOrder[findIndex + 1],
        newOrder[findIndex],
      ];
    }
    setListOrder(newOrder);
    localStorage.setItem(
      localStorageKey,
      JSON.stringify({
        ...JSON.parse(localStorage.getItem(localStorageKey)),
        order: newOrder,
      }),
    );
  }

  return (
    <MediaListsLayout>
      {listOrder &&
        listOrder.map(
          (slug, index) =>
            map.has(slug) && (
              <MediaListRow
                key={map.get(slug).title}
                list={map.get(slug)}
                localStorageKey={localStorageKey}
                getLink={getLink}
                updateRowOrder={updateRowOrder}
                disabled={{
                  up: index === 0,
                  down: index === lists.length - 1,
                }}
                scrollMode="reset"
              />
            ),
        )}
    </MediaListsLayout>
  );
}
