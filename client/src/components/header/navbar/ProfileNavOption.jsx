import { useEffect, useRef, useState } from "react";
import useUserAuth from "../../../hooks/useUserAuth";
import ProfileDropdownOptions from "./ProfileDropdownOptions";
import NavOption from "./NavOption";
import { CgProfile } from "react-icons/cg";

export default function ProfileNavOption({ dropdownDirection }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const userAuth = useUserAuth();
  const headerRef = useRef(null);
  const closeTimeoutRef = useRef(null);
  const user = userAuth?.data?.data?.user;

  useEffect(() => {
    return () => clearTimeout(closeTimeoutRef.current);
  }, []);

  if (userAuth.isPending && !user) return null;

  if (!user)
    return (
      <div className="flex-1 px-2 flex self-center">
        <NavOption to={"/login"}>
          <button
            className="flex justify-center items-center gap-5 w-full bg-primary text-sm md:text-base whitespace-nowrap
        font-heading tracking-wide text-content rounded-lg font-bold py-2 px-3 hover:opacity-70 cursor-pointer"
          >
            Join Now
          </button>
        </NavOption>
      </div>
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
      className="flex items-center justify-center flex-1"
      ref={headerRef}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") handleMouseEnter();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") handleMouseLeave();
      }}
    >
      <button
        ref={headerRef}
        className="group/profile cursor-pointer"
        onClick={() => setIsProfileOpen((prev) => !prev)}
      >
        <div className="flex flex-col gap-2 justify-end items-center h-full text-content group-hover/profile:text-primary">
          <CgProfile className="size-4.5 lg:size-6" />
          <span className="text-[14px] lg:text-base">Profile</span>
        </div>
      </button>
      <ProfileDropdownOptions
        headerRef={headerRef}
        user={user}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
        dropdownDirection={dropdownDirection}
      />
    </div>
  );
}
