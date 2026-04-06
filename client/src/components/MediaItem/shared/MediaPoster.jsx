import { useEffect, useState } from "react";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({ mediaData, type, isBlured = false }) {
  const [isUnblurImage, setIsUnblurImage] = useState(false);

  useEffect(() => {
    if (type !== "episode") return;
    setIsUnblurImage(false);
  }, [mediaData.id]);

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

  const shouldBlur = isBlured && type === "episode";

  const config = posterConfig[type];
  return (
    <div className={`my-auto ${config.width} w-full relative overflow-hidden`}>
      {mediaData[config.key] ? (
        <>
          <figure
            className={`my-auto ${config.ratio} w-full bg-gray-950 rounded-2xl`}
          >
            <img
              src={`https://image.tmdb.org/t/p/w500/${mediaData[config.key]}`}
              alt={`Image of ${mediaData.title}`}
              className={`w-full h-auto block rounded-2xl object-cover transition-all duration-300 ${shouldBlur && !isUnblurImage ? "blur-xl scale-105" : ""}`}
            />
          </figure>
          {shouldBlur && (
            <button
              className="absolute bottom-0 right-0 mr-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1 cursor-pointer hover:opacity-70"
              title="Episode Image hidden to avoid spoilers"
              onClick={(e) => {
                e.preventDefault();
                setIsUnblurImage(!isUnblurImage);
              }}
            >
              {!isUnblurImage ? "Reveal Image" : "Hide Image"}
            </button>
          )}
        </>
      ) : (
        <div
          className={`bg-gray-950 rounded-2xl flex justify-center items-center w-full h-auto ${config.ratio}`}
        >
          <div
            className={`flex items-center justify-between gap-1 overflow-hidden`}
          >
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
