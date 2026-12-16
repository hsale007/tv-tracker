import { useRef, useState } from "react";
import Dropdown from "../../../shared/Dropdown";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoDotFill } from "react-icons/go";

export default function SeasonDropdown({
  seasons,
  selectedSeason,
  setSelectedSeason,
  expandContainer,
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
            console.log({ expandContainer });
            expandContainer();
            toggleDropdown();
          }}
          aria-expanded={isOpen}
        >
          <h2 className="text-lg sm:text-xl lg:text-2xl text-primary font-bold">
            Season {selectedSeason}
          </h2>

          <TiArrowSortedDown
            className={`${!isOpen ? "rotate-0" : "rotate-180"} size-4 sm:size-5 transition-transform duration-250`}
          />
        </button>
      </div>
      <Dropdown
        headerRef={headerRef}
        otherClassNames={"max-h-[200px] overflow-y-auto custom-scrollbar"}
        isOpen={isOpen}
        onClose={closeDropdown}
        align="start"
      >
        {seasons.map((seasonNumber) => (
          <div
            key={seasonNumber}
            className="w-max flex items-center gap-5 px-2"
          >
            <button
              className=" text-sm md:text-base cursor-pointer hover:text-branding"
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
