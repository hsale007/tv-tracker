import { useEffect, useRef } from "react";
import MediaCard from "../media/MediaCard/MediaCard.jsx";
import LoadingSpinner from "../LoadingSpinner.jsx";

export default function SingleListResults({
  list,
  userLists,
  fetchNextPage = null,
  loadingRef,
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (!sentinelRef || !fetchNextPage) return;
    const sentinel = sentinelRef.current;
    const options = {
      rootMargin: "100px",
      scrollMargin: "0px",
      threshold: 1.0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && loadingRef && !loadingRef.current) {
          fetchNextPage();
          loadingRef.current = true;
        }
      });
    }, options);

    observer.observe(sentinel);
  }, [sentinelRef]);
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] px-10 gap-8 max-w-full">
        {list.map((item) => (
          <MediaCard
            key={`${item.id}-${item.type}`}
            item={item}
            userLists={userLists}
          />
        ))}
      </div>
      <div
        className={`mb-3 flex justify-center ${loadingRef && loadingRef.current ? "visible" : "invisible"}`}
      >
        <LoadingSpinner />
      </div>

      {fetchNextPage !== null && <div ref={sentinelRef}></div>}
    </>
  );
}
