import { useState, useEffect } from "react";
import isInList from "../utils/isInList";
import { successToast, errorToast } from "../helpers/toast";

function useListStatus(userLists, item) {
  const [listStatus, setListStatus] = useState({});
  useEffect(() => {
    if (userLists)
      userLists.map(({ slug }) => {
        setListStatus((prev) => ({
          ...prev,
          [slug]: isInList(userLists, slug, item.id, item.type),
        }));
      });
  }, [userLists]);

  console.log(listStatus);

  const toggleList = (slug) => {
    if (!listStatus[slug])
      setListStatus((prev) => ({
        ...prev,
        [slug]: isInList(userLists, slug, item.id, item.type),
      }));
    const { title } = userLists.find((list) => list.slug === slug);
    if (!listStatus[slug]) successToast(`Added to ${title}`);
    else successToast(`Removed from ${title}`, "🗑");
    setListStatus((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return { listStatus, toggleList };
}

export { useListStatus };
