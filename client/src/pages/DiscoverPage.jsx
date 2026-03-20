import { useEffect, useState } from "react";
import MediaListRow from "../components/MediaListRow";
import { useDiscoverLists } from "../hooks/useDiscover";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useAuth from "../hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

export default function DiscoverPage() {
  const [listOrder, setListOrder] = useState(null);

  const userLists = useUserLists();
  const queryClient = useQueryClient();
  const userAuth = useAuth();
  const {
    data: discoverLists,
    map: discoverMap,
    isLoading,
    error,
  } = useDiscoverLists();
  useEffect(() => {
    if (!listOrder && !isLoading && !userAuth.isLoading) {
      const storage =
        JSON.parse(
          localStorage.getItem(
            `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
          ),
        ) || {};
      if (storage.order) {
        setListOrder(storage.order);
        return;
      }
      const order = { order: discoverLists?.data.map((list) => list.slug) };
      localStorage.setItem(
        `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
        JSON.stringify({ ...storage, order: order.order }),
      );
      setListOrder(order.order);
    }
  }, [discoverLists, isLoading, userAuth.isLoading]);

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
      if (findIndex === discoverMap.size - 1 || findIndex === -1) return;
      [newOrder[findIndex], newOrder[findIndex + 1]] = [
        newOrder[findIndex + 1],
        newOrder[findIndex],
      ];
    }
    setListOrder(newOrder);
    localStorage.setItem(
      `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
      JSON.stringify({
        ...JSON.parse(
          localStorage.getItem(
            `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
          ),
        ),
        order: newOrder,
      }),
    );
  }

  if (!listOrder) return <LoadingSpinnerPage />;

  return (
    <div className=" flex flex-col max-w-list-rows px-10 mx-auto mt-8 ">
      {!isLoading &&
        discoverMap &&
        listOrder &&
        listOrder.map((slug, index) => (
          <MediaListRow
            key={discoverMap.get(slug).title}
            list={discoverMap.get(slug)}
            userLists={userLists.data}
            getLink={(list) => `/discover/${list.slug}`}
            updateRowOrder={updateRowOrder}
            disabled={{
              up: index === 0,
              down: index === discoverMap.size - 1,
            }}
          />
        ))}
    </div>
  );
}
