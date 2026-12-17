import { useEffect, useRef } from "react";
import MediaCard from "../media/MediaCard/MediaCard.jsx";
import LoadingSpinner from "../LoadingSpinner.jsx";
import MediaCardPosterInfo from "../media/MediaCard/MediaCardPosterInfo.jsx";

export default function MultiPageListItems({ listItems, query, mediaType }) {
  const sentinelRef = useRef(null);
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isFetchNextPageError,
    isPaused,
    isRefetching,
  } = query;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      !hasNextPage ||
      isFetchNextPageError ||
      isPaused ||
      isFetchingNextPage ||
      isFetching ||
      isRefetching
    )
      return;

    const options = {
      rootMargin: "100px",
      threshold: 0,
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
    }, options);

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isFetchNextPageError,
    isFetching,
    isPaused,
    isRefetching,
  ]);

  return (
    <>
      {listItems.length !== 0 && (
        <>
          <div
            className=" grid w-full
                grid-cols-[repeat(auto-fill,minmax(130px,1fr))]
                sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]
                lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]
                gap-3 sm:gap-5 md:gap-7 lg:gap-8"
          >
            {listItems.map((item) => {
              return (
                <MediaCard
                  key={`${item.media.tmdbId}-${item.media.type}`}
                  listItem={item}
                  info={
                    <MediaCardPosterInfo
                      title={item.media.title}
                      tmdbId={item.media.tmdbId}
                      type={item.media.type}
                      releaseDate={item.media.releaseDate}
                    />
                  }
                />
              );
            })}
          </div>
          <div className={`py-3 flex justify-center`}>
            {isPaused ? (
              <div className="flex gap-2 items-end text-muted">
                <p className="leading-none">Waiting for connection</p>
                <div class="flex items-end gap-1.5 mb-0.5">
                  <span class="h-1.5 w-1.5 rounded-full bg-muted animate-bounce [animation-delay:-0.2s]"></span>
                  <span class="h-1.5 w-1.5 rounded-full bg-muted animate-bounce [animation-delay:-0.1s]"></span>
                  <span class="h-1.5 w-1.5 rounded-full bg-muted animate-bounce"></span>
                </div>
              </div>
            ) : isFetchingNextPage ? (
              <LoadingSpinner size={`size-8`} color="text-content" />
            ) : isFetchNextPageError ? (
              <div className="flex flex-col gap-2 items-center justify-center">
                <p className="text-content text-sm md:text-base">
                  Unable to load more{" "}
                  {mediaType
                    ? `${mediaType === "media" ? "movies/show" : mediaType}s`
                    : ""}
                </p>
                <p className="text-muted text-sm md:text-base">
                  Please try again
                </p>
                <button
                  className="bg-button-secondary p-2 rounded-lg text-content text-sm sm:text-md 
                  cursor-pointer hover:opacity-80"
                  onClick={fetchNextPage}
                >
                  {isFetchingNextPage ? "Trying again..." : "Try again"}
                </button>
              </div>
            ) : null}
          </div>

          {hasNextPage && <div ref={sentinelRef}></div>}
        </>
      )}
    </>
  );
}
