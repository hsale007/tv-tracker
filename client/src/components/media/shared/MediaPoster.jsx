import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({
  posterUrl,
  type,
  title,
  hideSpoilers = false,
  isBlured = false,
  setIsBlured,
  id,
}) {
  const aspectMap = {
    episode: "aspect-[16/9]",
    show: "aspect-[2/3]",
    movie: "aspect-[2/3]",
    history: "aspect-[16/9]",
  };

  const widthMap = {
    episode: "max-w-[500px]",
    show: "max-w-[350px]",
    movie: "max-w-[350px]",
    history: "max-w-[500px]",
    placeHolderPortrait: "w-[350px]",
    placeHolderLandscape: "w-[500px]",
  };

  return (
    <section>
      {posterUrl ? (
        <div className="relative">
          <figure
            className={`my-auto w-full overflow-hidden bg-gray-950 rounded-2xl ${aspectMap[type]} ${widthMap[type]}`}
          >
            <img
              src={`https://image.tmdb.org/t/p/w500/${posterUrl}`}
              alt={`Poster for ${title}`}
              className={`w-full h-full rounded-2xl object-cover transition-all duration-300 ${hideSpoilers && isBlured ? "blur-xl scale-105" : "scale-100"}`}
            />
          </figure>
          {hideSpoilers && (
            <button
              className="absolute bottom-0 right-0 mr-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1 cursor-pointer hover:opacity-70"
              title="Episode Image hidden to avoid spoilers"
              onClick={(e) => {
                e.preventDefault();
                if (id) setIsBlured(id);
              }}
            >
              {isBlured ? "Reveal Image" : "Hide Image"}
            </button>
          )}
        </div>
      ) : (
        <div
          className={`bg-gray-950 rounded-2xl flex justify-center items-center ${aspectMap[type]} 
          ${type === "movie" || type === "show" ? widthMap["placeHolderPortrait"] : widthMap["placeHolderLandscape"]}`}
        >
          <div className={`flex items-center gap-1.5 overflow-hidden`}>
            <PiTelevisionBold size={32} className="text-content" />
            <h1 className="text-2xl font-bold text-branding font-branding">
              Tracker
            </h1>
            <PiFilmReelFill size={32} className="text-content" />
          </div>
        </div>
      )}
    </section>
  );
}
