import { FaSearch } from "react-icons/fa";
import { VscListSelection } from "react-icons/vsc";
import { MdAutoAwesome } from "react-icons/md";
import NavOption from "./NavOption";
import ProfileNavOption from "./ProfileNavOption";

export default function DesktopNav() {
  return (
    <nav
      aria-label="Desktop Navigation"
      className="flex gap-10 text-xl font-heading text-content items-end my-auto"
    >
      <NavOption to={`/search`}>
        <FaSearch className="size-4 lg:size-5" />
        <span className="text-[14px] lg:text-base">Search</span>
      </NavOption>
      <NavOption to={`/discover`}>
        <MdAutoAwesome className="size-5 lg:size-6" />
        <span className="text-[14px] lg:text-base">Discover</span>
      </NavOption>
      <NavOption to={`/lists/me/lists`}>
        <VscListSelection className="size-4 lg:size-5" />
        <span className="text-[14px] lg:text-base">Lists</span>
      </NavOption>
      <ProfileNavOption />
    </nav>
  );
}
