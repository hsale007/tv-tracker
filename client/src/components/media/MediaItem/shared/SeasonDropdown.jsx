import { useRef, useState } from "react";
import Dropdown from "../../../shared/Dropdown";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoDotFill } from "react-icons/go";

export default function SeasonDropdown({
  seasons,
  selectedSeason,
  setSelectedSeason,
  isCollapsed,
  toggleCollapsed,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef(null);

  function toggleDropdown() {
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  return (
    <>
      <div ref={headerRef}>
        <button
          className="text-content flex gap-1.5 items-center hover:opacity-70 cursor-pointer"
          onClick={() => {
            if (isCollapsed) toggleCollapsed();
            toggleDropdown();
          }}
          aria-expanded={isOpen}
        >
          <h2 className="text-2xl text-primary font-heading font-bold">
            Season {selectedSeason}
          </h2>

          <TiArrowSortedDown
            size={24}
            className={`${!isOpen ? "rotate-0" : "rotate-180"} transition-transform duration-250`}
          />
        </button>
      </div>
      <Dropdown
        headerRef={headerRef}
        otherClassNames={"max-h-[200px] overflow-y-auto"}
        isOpen={isOpen}
        onClose={closeDropdown}
      >
        {seasons.map((seasonNumber) => (
          <div
            key={seasonNumber}
            className="w-max flex items-center gap-5 px-2"
          >
            <button
              className=" text-lg  cursor-pointer hover:text-branding"
              onClick={() => {
                setSelectedSeason(seasonNumber);
                closeDropdown();
              }}
            >
              <span>Season {seasonNumber}</span>
            </button>
            {seasonNumber === selectedSeason && (
              <GoDotFill className="text-branding" />
            )}
          </div>
        ))}
      </Dropdown>
    </>
  );
}
