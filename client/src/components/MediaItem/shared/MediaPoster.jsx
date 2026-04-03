import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({ mediaData, type }) {
  const posterConfig = {
    episode: {
      key: "stillPath",
      ratio: "aspect-[16/9]",
      width: "max-w-[500px]",
    },
    show: {
      key: "posterPath",
      ratio: "aspect-2/3",
      width: "max-w-[350px]",
    },
    movie: {
      key: "posterPath",
      ratio: "aspect-2/3",
      width: "max-w-[350px]",
    },
  };

  const config = posterConfig[type];
  return (
    <div className={`my-auto ${config.width}`}>
      {mediaData[config.key] ? (
        <figure
          className={`my-auto ${config.ratio} w-full bg-gray-950 rounded-2xl`}
        >
          <img
            src={`https://image.tmdb.org/t/p/w500/${mediaData[config.key]}`}
            alt={`Image of ${mediaData.title}`}
            className="w-full h-auto block rounded-2xl object-cover"
          />
        </figure>
      ) : (
        <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center">
          <div className="flex items-center justify-between gap-1 max-w-full overflow-hidden">
            <PiTelevisionBold size={26} className="text-content" />
            <h1 className="text-xl font-bold text-branding font-branding">
              Tracker
            </h1>
            <PiFilmReelFill size={26} className="text-content" />
          </div>
        </div>
      )}
    </div>
  );
}
