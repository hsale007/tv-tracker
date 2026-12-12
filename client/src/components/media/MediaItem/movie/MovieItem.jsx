import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";
import { generateSlug } from "../../../../utils/generateSlug";
import MediaItemLayout from "../MediaItemLayout";

export default function MovieItem({ mediaData, mediaLibrary }) {
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const historyItemId = mediaLibrary?.history?.id;

  return (
    <MediaItemLayout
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
          mediaLibrary={mediaLibrary}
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
              mediaLibrary={mediaLibrary}
              slug={slug}
            />
          )}
        </>
      }
    />
  );
}
