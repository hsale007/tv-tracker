import { Link, useLocation } from "react-router";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { FaSearch } from "react-icons/fa";
import { VscListSelection } from "react-icons/vsc";
import { MdAutoAwesome } from "react-icons/md";
import { useEffect, useState } from "react";
import { useLogout } from "../../hooks/useMutateUser";
import DropDownItems from "./DropDownItems";
import { MdOutlineLightMode } from "react-icons/md";
import { useTheme } from "../../contexts/ThemeContext";
import { MdDarkMode } from "react-icons/md";
import useUserAuth from "../../hooks/useUserAuth";

export default function Navbar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const userAuth = useUserAuth();
  const { mutate: handeLogout, isPending, error } = useLogout();
  const location = useLocation();
  const { theme, handleThemeToggle } = useTheme();

  useEffect(() => {
    setIsProfileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="sticky z-50 top-0 bg-background border-b border-border shadow-[0_4px_20px_rgba(0,0,0,0.4)] text-content shadow-sm/15 px-10">
        <div className="flex justify-around mx-auto h-20 items-stretch">
          <Link to={"/"}>
            <div className="logo-section flex gap-3 items-center h-full">
              <PiTelevisionBold size={32} className="text-content" />
              <h1 className="text-4xl font-bold text-branding font-branding">
                Tracker
              </h1>
              <PiFilmReelFill size={32} className="text-content" />
            </div>
          </Link>
          <div className="flex gap-8 text-xl font-heading text-content items-end my-auto">
            <Link to={"/search"}>
              <div className="flex flex-col gap-2 justify-center items-center h-full hover:text-primary">
                <FaSearch size={20} />
                <span>Search</span>
              </div>
            </Link>
            <Link to={"/discover"}>
              <div className="flex flex-col gap-2 justify-center items-center h-full hover:text-primary">
                <MdAutoAwesome size={24} />
                <span>Discover</span>
              </div>
            </Link>
            <Link to={"/lists/me/lists"}>
              <div className="flex flex-col gap-2 justify-center items-center h-full hover:text-primary">
                <VscListSelection size={20} />
                <span>Lists</span>
              </div>
            </Link>
            {userAuth.data?.data?.user ? (
              <DropDownItems
                user={userAuth.data.data.user}
                logout={handeLogout}
                profileDropdown={{ isProfileOpen, setIsProfileOpen }}
              />
            ) : (
              <>
                <Link to={"/login"}>
                  <button className="flex justify-center items-center gap-5 mt-2 mb-3 w-full bg-primary font-heading tracking-wide text-content rounded-lg text-xl font-bold py-2 px-3 hover:opacity-70 cursor-pointer">
                    Join Now
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <button
        className={`z-22 fixed bottom-5 left-5 cursor-pointer p-1.5 ${theme === "dark" ? "bg-black/60" : "bg-white/60"} rounded-full`}
        onClick={handleThemeToggle}
      >
        {theme === "dark" ? (
          <MdOutlineLightMode size={22} color="white" />
        ) : (
          <MdDarkMode size={22} color="black" />
        )}
      </button>
    </>
  );
}
