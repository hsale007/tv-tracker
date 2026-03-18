import { Link } from "react-router";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";

export default function Navbar() {
  return (
    <header className="sticky py-4 z-50 top-0 bg-background text-content shadow-sm/15">
      <div className="flex justify-between items-center max-w-[1400px] mx-auto">
        <Link to={"/"}>
          <div className="logo-section flex gap-3 items-center">
            <PiTelevisionBold size={32} className="text-content" />
            <h1 className="text-4xl font-bold text-branding font-branding">
              Tracker
            </h1>
            <PiFilmReelFill size={32} className="text-content" />
          </div>
        </Link>
        <div className="flex gap-3 text-xl font-heading">
          <Link to={"/search?type=multi"}>Search</Link>
          <Link to={"/dashboard"}>
            <p>Dashboard</p>
          </Link>
          <p>Lists</p>
          <p>Profile</p>
        </div>
      </div>
    </header>
  );
}
