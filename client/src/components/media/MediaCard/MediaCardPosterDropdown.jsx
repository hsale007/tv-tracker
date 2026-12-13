import MediaCardMovieActions from "./MediaCardMovieDropdown";
import MediaCardShowActions from "./MediaCardShowDropdown";

export default function MediaCardPosterDropdown({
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
