import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import { generateSlug } from "../../../../utils/generateSlug";

export default function MovieItem({ mediaData, mediaLists }) {
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);

  return (
    <>
      <MediaContainer>
        <MediaPoster
          key={mediaData.tmdbId}
          posterUrl={mediaData.posterPath}
          type={"movie"}
          title={mediaData.title}
        />
        <MovieInfo mediaData={mediaData} mediaLists={mediaLists} />
        <MovieDetails mediaData={mediaData} />
      </MediaContainer>

      {/* <CastList cast={mediaData.cast} slug={slug} /> */}

      {mediaData.collection && (
        <CollectionList
          collection={mediaData.collection}
          mediaLists={mediaLists}
          slug={slug}
        />
      )}
    </>
  );
}
