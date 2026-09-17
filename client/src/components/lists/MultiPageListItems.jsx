import { useEffect, useRef } from "react";
import MediaCard from "../media/MediaCard/MediaCard.jsx";
import LoadingSpinner from "../LoadingSpinner.jsx";

export default function MultiPageListItems({
  listData,
  userLists,
  resetResults = null,
}) {
  const sentinelRef = useRef(null);
  const { fetchNextPage, hasNextPage, listItems, isFetchingNextPage } =
    listData;
  // console.log(listData);
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinelRef || !hasNextPage) return;

    const options = {
      rootMargin: "100px",
      threshold: 0,
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
    }, options);

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [sentinelRef, isFetchingNextPage, fetchNextPage, hasNextPage]);

  useEffect(() => {
    if (resetResults?.current) resetResults.current = false;
  }, [resetResults]);

  return (
    <>
      {listItems.length !== 0 && (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] px-10 gap-8 max-w-full">
            {listItems.map((item) => (
              <MediaCard
                key={`${item.id}-${item.type}`}
                item={item}
                userLists={userLists}
              />
            ))}
          </div>
          <div
            className={`mb-3 flex justify-center ${isFetchingNextPage ? "visible" : "invisible"}`}
          >
            <LoadingSpinner />
          </div>

          {hasNextPage && <div ref={sentinelRef}></div>}
        </>
      )}
    </>
  );
}
