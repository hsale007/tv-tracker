import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";
import MediaPoster from "../../shared/MediaPoster";

export default function MovieItem({ mediaData, mediaLists, slug }) {
  console.log(mediaData);
  return (
    <>
      <div className="grid grid-cols-[auto_1fr] xl:grid-cols-[auto_1fr_auto] gap-8 xl:gap-12 ">
        <div className={`w-movie`}>
          <MediaPoster
            posterUrl={mediaData.posterPath}
            id={mediaData.id}
            type={"movie"}
            title={mediaData.title}
          />
        </div>
        <MovieInfo mediaData={mediaData} mediaLists={mediaLists} />
        <MovieDetails mediaData={mediaData} />
      </div>

      <CastList cast={mediaData.cast} slug={slug} />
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
