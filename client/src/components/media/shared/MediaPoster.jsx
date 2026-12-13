import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({
  posterUrl,
  type,
  title,
  hideSpoilers = false,
  isUnblurred = false,
  setIsUnblurred,
  id,
  children,
}) {
  const aspectMap = {
    episode: "aspect-[16/9]",
    show: "aspect-[2/3]",
    movie: "aspect-[2/3]",
    history: "aspect-[16/9]",
    card: "aspect-[2/3]",
    episodeCard: "aspect-[16/9]",
  };

  // const widthMap = {
  //   episode: "max-w-[500px]",
  //   show: "max-w-[350px]",
  //   movie: "max-w-[350px]",
  //   history: "max-w-[500px]",
  //   placeHolderPortrait: "max-w-[350px]",
  //   placeHolderLandscape: "max-w-[500px]",
  //   card: "w-full",
  //   episodeCard: "w-full",
  // };

  return (
    <div className="relative my-auto">
      {posterUrl ? (
        <div className="min-w-0">
          <figure
            className={`my-auto overflow-hidden bg-gray-950 rounded-2xl min-w-0 ${aspectMap[type]}`}
          >
            <img
              src={`https://image.tmdb.org/t/p/w500/${posterUrl}`}
              alt={`Poster for ${title}`}
              className={`w-full h-full rounded-2xl object-cover transition-all duration-300 ${hideSpoilers && !isUnblurred ? "blur-xl scale-105" : "scale-100"}`}
            />
          </figure>
          {hideSpoilers && (
            <button
              className="absolute bottom-0 right-0 mr-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1 cursor-pointer hover:opacity-70"
              title="Episode Image hidden to avoid spoilers"
              onClick={(e) => {
                e.preventDefault();
                if (id) setIsUnblurred(id);
              }}
            >
              {!isUnblurred ? "Reveal Image" : "Hide Image"}
            </button>
          )}
        </div>
      ) : (
        <div
          className={`bg-gray-950 rounded-2xl flex justify-center items-center ${aspectMap[type]}`}
        >
          <div className={`flex items-center justify-center gap-1.5 w-full`}>
            <PiTelevisionBold size={32} className="text-content" />
            <h1
              className={`${type === "card" ? "text-xl" : "text-3xl"} font-bold text-branding font-branding`}
            >
              Tracker
            </h1>
            <PiFilmReelFill size={32} className="text-content" />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
