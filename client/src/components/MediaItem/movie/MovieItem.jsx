import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MediaPoster from "../shared/MediaPoster";
import MovieInfo from "./MovieInfo";
import CollectionList from "../shared/CollectionList";

export default function MovieItem({ mediaData, userLists }) {
  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <MediaPoster mediaData={mediaData} />
        <MovieInfo mediaData={mediaData} userLists={userLists} />
        <MovieDetails mediaData={mediaData} />
      </div>

      <CastList cast={mediaData.cast} />
      {mediaData.collection && (
        <CollectionList
          collection={mediaData.collection}
          userLists={userLists}
        />
      )}
    </>
  );
}
