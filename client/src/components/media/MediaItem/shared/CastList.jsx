import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer";
import useCollapsibleState from "../../../../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import ListRowHeader from "../../../shared/ListRowHeader";
import Tooltip from "../../../shared/Tooltip";
import { useRef, useState } from "react";

export default function CastList({ cast, slug }) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(slug, "cast");
  const [hoveredElem, setHoveredElem] = useState(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const handleMouseEnter = (elem, index, field) => {
    const target = elem?.target;
    if (!target || !index || !field || elem.scrollWidth <= elem.offsetWidth)
      return;
    setHoveredElem({ index, field });
    setIsTruncated(true);
  };

  const handleMouseLeave = () => {
    setIsTruncated(false);
    setHoveredElem(null);
  };

  const truncMap = useRef({});
  // // console.log(cast);
  if (isCollapsed === null) return null;
  // console.log(truncMap?.current);
  return (
    <section className="flex flex-col gap-2 group/row">
      <ListRowHeader
        title={"Top Cast"}
        hasItems={cast.length !== 0}
        toggleCollapsed={toggleCollapsed}
        isCollapsed={isCollapsed}
      />
      <HorizontalScrollableContainer
        isCollapsed={isCollapsed}
        type={"cast"}
        data={cast}
      >
        {cast.map((c, index) => (
          <div
            key={`${c.id}-${c.job || c.character}`}
            className="flex flex-col gap-2"
          >
            {c.profilePath ? (
              <figure className="aspect-2/3 bg-black/20 snap-start rounded-xl w-full">
                <img
                  src={`https://image.tmdb.org/t/p/w200/${c.profilePath}`}
                  className="w-full h-auto block rounded-2xl object-cover"
                />
              </figure>
            ) : (
              <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center w-full">
                <div className="flex items-center justify-between gap-1 max-w-full overflow-hidden">
                  <PiTelevisionBold size={26} className="text-content" />
                  <h1 className="text-xl font-bold text-branding font-branding">
                    Tracker
                  </h1>
                  <PiFilmReelFill size={26} className="text-content" />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-0.5 text-[.93rem] group/tooltip">
              <p
                className="text-content font-content font-bold font-offset truncate tracking-wide"
                ref={(elem) => {
                  if (elem)
                    truncMap.current[`${c.id}-${c.job || c.character}-actor`] =
                      elem;
                }}
                onMouseEnter={(e) => handleMouseEnter(e, index, "actor")}
                onMouseLeave={handleMouseLeave}
              >
                {c.name}
              </p>
              <Tooltip
                label={c.name}
                elem={truncMap.current[`${c.id}-${c.job || c.character}-actor`]}
              />
              <p
                className="text-muted font-content font-offset truncate -mt-1"
                ref={(elem) => {
                  if (elem)
                    truncMap.current[
                      `${c.id}-${c.job || c.character}-character`
                    ] = elem;
                }}
                onMouseEnter={(e) => handleMouseEnter(e, index, "character")}
                onMouseLeave={handleMouseLeave}
              >
                {c.character}
              </p>

              <Tooltip
                label={c.character}
                elem={
                  truncMap.current[`${c.id}-${c.job || c.character}-character`]
                }
              />
            </div>
          </div>
        ))}
      </HorizontalScrollableContainer>
    </section>
  );
}
