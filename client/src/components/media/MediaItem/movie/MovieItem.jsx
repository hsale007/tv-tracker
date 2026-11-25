import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";
import { generateSlug } from "../../../../utils/generateSlug";
import HistorySidebar from "../../../history/HistorySidebar";
import { useState } from "react";
import MediaItemLayout from "../MediaItemLayout";

export default function MovieItem({ mediaData, mediaLists }) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          movieRuntime={mediaData.runtime}
          title={mediaData.title}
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
          historyItemId={mediaLists?.["history"]?.id}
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
