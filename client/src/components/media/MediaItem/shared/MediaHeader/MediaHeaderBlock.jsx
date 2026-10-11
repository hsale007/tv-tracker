import MediaHeader from "./MediaHeader";
import MediaMeta from "./MediaMeta";

export default function MediaHeaderBlock({
  ageRating,
  runtime,
  genres,
  title,
  releaseDate,
  children,
}) {
  return (
    <div className="flex flex-col">
      {children}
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
