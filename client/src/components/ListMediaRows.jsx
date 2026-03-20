import { useState, useEffect } from "react";
import useUserLists from "../hooks/useUserLists";
import MediaListRow from "./MediaListRow";

export default function ListMediaRows({
  localStorageKey,
  lists,
  map,
  getLink,
}) {
  const [listOrder, setListOrder] = useState(null);
  const userLists = useUserLists();
  useEffect(() => {
    const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
    console.log(storage, localStorageKey);
    if (storage.order) {
      setListOrder(storage.order);
      return;
    }
    const order = { order: lists?.data.map((list) => list.slug) };
    localStorage.setItem(
      localStorageKey,
      JSON.stringify({ ...storage, order: order.order }),
    );
    setListOrder(order.order);
  }, []);

  function updateRowOrder(action, updateSlug) {
    let newOrder = [...listOrder];
    if (action === "up") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex === 0 || findIndex === -1) return;
      [newOrder[findIndex], newOrder[findIndex - 1]] = [
        newOrder[findIndex - 1],
        newOrder[findIndex],
      ];
    } else if (action === "down") {
      const findIndex = newOrder.findIndex((slug) => updateSlug === slug);
      if (findIndex === map.size - 1 || findIndex === -1) return;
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
    <div className=" flex flex-col max-w-list-rows px-10 mx-auto mt-8 gap-3 ">
      {listOrder &&
        listOrder.map((slug, index) => (
          <MediaListRow
            key={map.get(slug).title}
            list={map.get(slug)}
            localStorageKey={localStorageKey}
            userLists={userLists.data?.data}
            getLink={getLink}
            updateRowOrder={updateRowOrder}
            disabled={{
              up: index === 0,
              down: index === map.size - 1,
            }}
          />
        ))}
    </div>
  );
}
