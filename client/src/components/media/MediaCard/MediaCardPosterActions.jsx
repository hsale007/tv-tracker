import MediaCardMovieActions from "./MediaCardMovieActions";
import MediaCardShowActions from "./MediaCardShowActions";

export default function MediaCardPosterActions({
  title,
  tmdbId,
  type,
  releaseDate,
}) {
  return (
    <>
      {type === "show" && (
        <MediaCardShowActions
          title={title}
          releaseDate={releaseDate}
          tmdbId={tmdbId}
        />
      )}
      {type === "movie" && (
        <MediaCardMovieActions
          title={title}
          releaseDate={releaseDate}
          tmdbId={tmdbId}
        />
      )}
    </>
  );
}
