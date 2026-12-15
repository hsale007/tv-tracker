import { useEffect, useRef, useState } from "react";
import useUserAuth from "../../../hooks/useUserAuth";
import ProfileDropdownOptions from "./ProfileDropdownOptions";
import NavOption from "./NavOption";
import { CgProfile } from "react-icons/cg";

export default function ProfileNavOption() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const userAuth = useUserAuth();
  const headerRef = useRef(null);
  const closeTimeoutRef = useRef(null);
  const user = userAuth?.data?.data?.user;

  useEffect(() => {
    return () => clearTimeout(closeTimeoutRef.current);
  }, []);

  if (!user)
    return (
      <NavOption to={"/login"}>
        <button className="flex justify-center items-center gap-5 mt-2 mb-3 w-full bg-primary font-heading tracking-wide text-content rounded-lg text-xl font-bold py-2 px-3 hover:opacity-70 cursor-pointer">
          Join Now
        </button>
      </NavOption>
    );

  function handleMouseLeave() {
    closeTimeoutRef.current = setTimeout(() => {
      setIsProfileOpen(false);
    }, 150);
  }

  function handleMouseEnter() {
    setIsProfileOpen(true);
    clearTimeout(closeTimeoutRef.current);
  }

  return (
    <div
      ref={headerRef}
      className="relative flex items-center justify-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button ref={headerRef} className="group/profile">
        <div className="flex flex-col gap-2 justify-center items-center h-full group-hover/profile:text-primary">
          <CgProfile className="size-4 lg:size-5 text-content" />
          <span className="text-[14px] lg:text-base text-content">Profile</span>
        </div>
      </button>
      <div className="absolute top-[120%] left-20">
        <ProfileDropdownOptions
          headerRef={headerRef}
          user={user}
          isProfileOpen={isProfileOpen}
          setIsProfileOpen={setIsProfileOpen}
        />
      </div>
    </div>
  );
}
