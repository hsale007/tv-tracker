import { useState, useEffect } from "react";
import MediaListRow from "./MediaListRow";

export default function ListsSection({
  localStorageKey,
  lists,
  getLink,
  userLists,
}) {
  const [listOrder, setListOrder] = useState([]);
  const map = new Map(lists.map((list) => [list.slug, list]));
  useEffect(() => {
    const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
    if (storage.order) {
      const updatedLists = [
        ...new Set([
          ...storage.order.filter((slug) => map.get(slug)),
          ...map.keys(),
        ]),
      ];
      setListOrder(updatedLists);
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({ ...storage, order: updatedLists }),
      );
    } else {
      const order = { order: lists.map((list) => list.slug) };
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({ ...storage, order: order.order }),
      );
      setListOrder(order.order);
    }
  }, [lists]);

  function updateRowOrder(action, updateSlug) {
    console.log(action, updateSlug);
    const newOrder = [...listOrder];
    if (action === "up") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex <= 0) return;
      [newOrder[findIndex], newOrder[findIndex - 1]] = [
        newOrder[findIndex - 1],
        newOrder[findIndex],
      ];
    } else if (action === "down") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex >= lists.length || findIndex === -1) return;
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
    <div className=" flex flex-col mx-auto mt-8 gap-5 max-w-list-rows w-full">
      {listOrder &&
        listOrder.map(
          (slug, index) =>
            map.has(slug) && (
              <MediaListRow
                key={map.get(slug).title}
                list={map.get(slug)}
                localStorageKey={localStorageKey}
                userLists={userLists}
                getLink={getLink}
                updateRowOrder={updateRowOrder}
                disabled={{
                  up: index === 0,
                  down: index === lists.length - 1,
                }}
              />
            ),
        )}
    </div>
  );
}
