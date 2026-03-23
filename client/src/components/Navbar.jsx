import { Link, useLocation } from "react-router";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { FaSearch } from "react-icons/fa";
import { VscListSelection } from "react-icons/vsc";
import { LuLogOut } from "react-icons/lu";
import { CgProfile } from "react-icons/cg";
import { MdAutoAwesome } from "react-icons/md";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../contexts/UserContext";
import { useLogout } from "../hooks/useMutateUser";

export default function Navbar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user } = useContext(UserContext);
  const { mutate: handeLogout, isPending, error } = useLogout();
  const location = useLocation();

  useEffect(() => {
    setIsProfileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky z-50 top-0 bg-background text-content shadow-sm/15">
      <div className="flex justify-between max-w-[1400px] mx-auto h-20 items-stretch">
        <Link to={"/"}>
          <div className="logo-section flex gap-3 items-center h-full">
            <PiTelevisionBold size={32} className="text-content" />
            <h1 className="text-4xl font-bold text-branding font-branding">
              Tracker
            </h1>
            <PiFilmReelFill size={32} className="text-content" />
          </div>
        </Link>
        <div className="flex gap-8 text-xl font-heading text-content">
          <Link to={"/search?type=multi"}>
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
          {user ? (
            <div
              className="relative group/profile"
              onMouseEnter={() => setIsProfileOpen(true)}
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              <Link to={"/lists/me/lists"}>
                <div className="flex flex-col gap-2 justify-center items-center h-full group-hover/profile:text-primary">
                  <CgProfile size={20} />
                  <span>Profile</span>
                </div>
              </Link>
              {isProfileOpen && (
                <div className="absolute w-48 bg-background-dropdown text-primary right-[50%] translate-x-[50%] flex items-center justify-center flex-col border rounded-lg">
                  <div className="font-content text-content flex gap-4 w-full text-lg justify-between px-2 py-1">
                    <div className="overflow-hidden text-ellipsis w-[90%]">
                      <span>{user.username}</span>
                    </div>
                    <button
                      className="hover:text-primary cursor-pointer"
                      onClick={handeLogout}
                    >
                      <LuLogOut />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center">
              <Link to={"/login"}>
                <button className="flex justify-center items-center gap-5 mt-2 mb-3 w-full bg-primary font-heading tracking-wide text-content rounded-lg text-xl font-bold py-2 px-3 hover:opacity-70 cursor-pointer">
                  Join Now
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
