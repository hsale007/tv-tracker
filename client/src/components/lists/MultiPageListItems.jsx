import { useEffect, useRef } from "react";
import MediaCard from "../media/MediaCard/MediaCard.jsx";
import LoadingSpinner from "../LoadingSpinner.jsx";
import { useUserLists } from "../../hooks/useUserLists.js";
import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage.jsx";
import MediaCardInfo from "../media/MediaCard/MediaCardInfo.jsx";
import { PiFilmReel, PiTelevisionBold } from "react-icons/pi";
import { generateSlug } from "../../utils/generateSlug.js";

export default function MultiPageListItems({ listData }) {
  const sentinelRef = useRef(null);
  const userLists = useUserLists();
  const { fetchNextPage, hasNextPage, listItems, isFetchingNextPage } =
    listData;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const options = {
      rootMargin: "100px",
      threshold: 0,
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
    }, options);

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [sentinelRef, isFetchingNextPage, fetchNextPage, hasNextPage, userLists]);

  if (userLists.isLoading) return <LoadingSpinnerPage />;
  return (
    <>
      {listItems.length !== 0 && (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] px-10 gap-8 max-w-full">
            {listItems.map((item) => {
              return (
                <MediaCard
                  key={`${item.media.tmdbId}-${item.media.type}`}
                  listItem={item}
                  info={
                    <MediaCardInfo
                      title={item.media.title}
                      to={`/${item.media.type}/${generateSlug(item.media.title, item.media.tmdbId)}`}
                    >
                      <div className="flex gap-1 items-center justify-center text-muted text-sm">
                        {item.media.type === "movie" && <PiFilmReel />}
                        {item.media.type === "show" && <PiTelevisionBold />}
                        <p className="font-content">{`${item.media.releaseDate ? new Date(item.media.releaseDate).getFullYear() : ""}`}</p>
                      </div>
                    </MediaCardInfo>
                  }
                />
              );
            })}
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
