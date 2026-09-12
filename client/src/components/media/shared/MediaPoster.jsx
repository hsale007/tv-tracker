import { useEffect, useState } from "react";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({
  posterUrl,
  id,
  type,
  title,
  isBlured = false,
}) {
  const [isUnblurImage, setIsUnblurImage] = useState(false);
  useEffect(() => {
    if (type !== "episode") return;
    setIsUnblurImage(false);
  }, [id]);

  const aspectMap = {
    episode: "aspect-[16/9]",
    show: "aspect-[2/3]",
    movie: "aspect-[2/3]",
    history: "aspect-[16/9]",
  };

  const shouldBlur = isBlured && type === "episode";
  // console.log(type);
  return (
    <div className={`relative overflow-hidden`}>
      {posterUrl ? (
        <>
          <figure
            className={`my-auto bg-gray-950 rounded-2xl ${aspectMap[type]}`}
          >
            <img
              src={`https://image.tmdb.org/t/p/w500/${posterUrl}`}
              alt={`Image of ${title}`}
              className={`w-full block rounded-2xl object-cover overflow-hidden transition-all duration-300 ${shouldBlur && !isUnblurImage ? "blur-xl scale-105" : ""}`}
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
          className={`bg-gray-950 rounded-2xl flex justify-center items-center w-full ${aspectMap[type]}`}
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
