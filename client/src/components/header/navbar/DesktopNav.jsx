import { FaSearch } from "react-icons/fa";
import { VscListSelection } from "react-icons/vsc";
import { MdAutoAwesome } from "react-icons/md";
import NavOption from "./NavOption";
import ProfileNavOption from "./ProfileNavOption";
import { LuInfo } from "react-icons/lu";

export default function DesktopNav() {
  return (
    <nav
      aria-label="Desktop Navigation"
      className="flex text-xl font-heading text-content pb-2 w-full max-w-md lg:max-w-lg gap-3 [&>*]:min-w-0 items-end"
    >
      <NavOption to={`/search/?type=media`}>
        <FaSearch className="size-4.5 lg:size-5.5" />
        <span className="text-[14px] lg:text-base">Search</span>
      </NavOption>
      <NavOption to={`/discover`}>
        <MdAutoAwesome className="size-5.5 lg:size-6.5" />
        <span className="text-[14px] lg:text-base">Discover</span>
      </NavOption>
      <NavOption to={`/lists/me/lists`}>
        <VscListSelection className="size-4.5 lg:size-6" />
        <span className="text-[14px] lg:text-base">Lists</span>
      </NavOption>
      <NavOption to={`/about`}>
        <LuInfo className="size-4.5 lg:size-6" />
        <span className="text-[14px] lg:text-base">About</span>
      </NavOption>
      <ProfileNavOption />
    </nav>
  );
}
