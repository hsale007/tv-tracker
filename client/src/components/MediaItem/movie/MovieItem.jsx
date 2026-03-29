import CastList from "../shared/CastList";
import MovieDetails from "./MovieDetails";
import MediaPoster from "../shared/MediaPoster";
import MovieInfo from "./MovieInfo";

export default function MovieItem({ mediaData, userLists }) {
  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <MediaPoster mediaData={mediaData} />
        <MovieInfo mediaData={mediaData} userLists={userLists} />
        <MovieDetails mediaData={mediaData} />
      </div>

      <CastList cast={mediaData.cast} />
    </>
  );
}
