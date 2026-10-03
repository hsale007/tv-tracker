import MediaHeader from "./MediaHeader";
import MediaMeta from "./MediaMeta";

export default function MediaHeaderBlock({ mediaData }) {
  const { ageRating, runtime, genres, title, releaseDate } = mediaData;

  return (
    <div className="flex flex-col">
      <MediaHeader title={title} releaseDate={releaseDate}></MediaHeader>
      <MediaMeta
        ageRating={ageRating}
        releaseDate={releaseDate}
        runtime={runtime}
        genres={genres}
      ></MediaMeta>
    </div>
  );
}
