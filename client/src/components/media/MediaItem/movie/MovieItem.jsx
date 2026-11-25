import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import { generateSlug } from "../../../../utils/generateSlug";
import MediaItemContainer from "../shared/MediaItemContainer";
import HistorySidebar from "../../../history/HistorySidebar";
import { useState } from "react";

export default function MovieItem({ mediaData, mediaLists }) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  return (
    <MediaItemContainer>
      <HistorySidebar
        historySidebarTarget={historySidebarTarget}
        setHistorySidebarTarget={setHistorySidebarTarget}
        movieRuntime={mediaData.runtime}
        title={mediaData.title}
      />
      <MediaContainer>
        <MediaPoster
          key={mediaData.tmdbId}
          posterUrl={mediaData.posterPath}
          type={"movie"}
          title={mediaData.title}
        />
        <MovieInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={mediaLists?.["history"]?.id}
        />
        <MovieDetails mediaData={mediaData} />
      </MediaContainer>

      <CastList cast={mediaData.cast} slug={slug} />

      {mediaData.collection && (
        <CollectionList
          collection={mediaData.collection}
          mediaLists={mediaLists}
          slug={slug}
        />
      )}
    </MediaItemContainer>
  );
}
