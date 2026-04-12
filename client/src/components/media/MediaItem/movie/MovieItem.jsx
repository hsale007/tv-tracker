import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MediaPoster from "../../shared/MediaPoster";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";

export default function MovieItem({ mediaData, userLists, slug }) {
  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10">
        <MediaPoster mediaData={mediaData} type={mediaData.type} />
        <MovieInfo mediaData={mediaData} userLists={userLists} />
        <MovieDetails mediaData={mediaData} />
      </div>

      <CastList cast={mediaData.cast} slug={slug} />
      {mediaData.collection && (
        <CollectionList
          collection={mediaData.collection}
          userLists={userLists}
          slug={slug}
        />
      )}
    </>
  );
}
