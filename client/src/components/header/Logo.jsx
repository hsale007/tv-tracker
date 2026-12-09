import { PiFilmReel, PiTelevisionBold } from "react-icons/pi";
import { Link } from "react-router";

export default function Logo() {
  return (
    <Link to={"/"}>
      <div className="logo-section flex gap-3 items-center h-full">
        <PiTelevisionBold size={32} className="text-content" />
        <h1 className="text-4xl font-bold text-branding font-branding">
          Tracker
        </h1>
        <PiFilmReel size={32} className="text-content" />
      </div>
    </Link>
  );
}
