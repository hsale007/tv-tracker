import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";
import { generateSlug } from "../../../../utils/generateSlug";
import HistorySidebar from "../../../history/HistorySidebar";
import { useState } from "react";
import MediaItemLayout from "../MediaItemLayout";
import { useGetHistoryItem } from "../../../../hooks/history/useGetHistory";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";

export default function MovieItem({ mediaData, mediaLists }) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const historyItemId = mediaLists?.["history"]?.id;

  const mediaHistory = useGetHistoryItem(historyItemId);

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchItems = historyItem?.watchItems;
  console.log({ mediaHistory });

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          movieRuntime={mediaData.runtime}
          displayTitle={mediaData.title}
          watchItems={watchItems}
        />
      }
      poster={
        <MediaPoster
          key={mediaData.tmdbId}
          posterUrl={mediaData.posterPath}
          type={"movie"}
          title={mediaData.title}
        />
      }
      info={
        <MovieInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
        />
      }
      details={<MovieDetails mediaData={mediaData} />}
      secondaryContent={
        <>
          <CastList cast={mediaData.cast} slug={slug} />
          {mediaData.collection && (
            <CollectionList
              collection={mediaData.collection}
              mediaLists={mediaLists}
              slug={slug}
            />
          )}
        </>
      }
    />
  );
}
