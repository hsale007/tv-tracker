import { FaSearch } from "react-icons/fa";
import { VscListSelection } from "react-icons/vsc";
import { MdAutoAwesome } from "react-icons/md";
import NavOption from "./NavOption";
import ProfileNavOption from "./ProfileNavOption";

export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="flex fixed inset-x-0 bottom-0 [&>*]:min-w-0 gap-5 bg-background z-40 border-t border-overlay-border h-(--mobile-nav-height) "
    >
      <NavOption to={`/search/?type=media`}>
        <FaSearch className="size-4" />
        <span className="text-sm">Search</span>
      </NavOption>
      <NavOption to={`/discover`}>
        <MdAutoAwesome className="size-5" />
        <span className="text-sm">Discover</span>
      </NavOption>
      <NavOption to={`/lists/me/lists`}>
        <VscListSelection className="size-4" />
        <span className="text-sm">Lists</span>
      </NavOption>
      <ProfileNavOption dropdownDirection="up" />
    </nav>
  );
}
