import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function MediaPoster({ mediaData }) {
  return (
    <div className="max-w-[350px]">
      {mediaData.posterPath ? (
        <figure className="rounded-2xl max-w-[350px]">
          <img
            src={`https://image.tmdb.org/t/p/w500/${mediaData.posterPath}`}
            alt={`Profile Image of ${mediaData.name}`}
            className="w-[350px]  rounded-2xl block"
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
