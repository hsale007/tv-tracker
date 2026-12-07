import MediaCard from "../../media/MediaCard/MediaCard.jsx";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import useCollapsibleState from "../../../hooks/useCollapsibleState.js";
import HorizontalScrollableContianer from "../../shared/HorizontalScrollableContainer.jsx";
import EmptyUserList from "../../shared/EmptyUserList.jsx";
import ListRowHeader from "../../shared/ListRowHeader.jsx";
import MediaCardPosterInfo from "../../media/MediaCard/MediaCardPosterInfo.jsx";

export default function ListRow({
  list,
  getLink,
  updateRowOrder,
  disabled,
  localStorageKey,
}) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    list.slug,
  );

  const isUserList = list.type === "watchlist" || list.type === "favorites";
  if (isCollapsed === null || (!isUserList && list.listItems?.length === 0))
    return null;

  return (
    <section className="flex flex-col gap-2 group/row w-full px-15">
      <div className="flex gap-3 items-center justify-between">
        <ListRowHeader
          title={list.title}
          toggleCollapsed={toggleCollapsed}
          isCollapsed={isCollapsed}
          hasItems={list.listItems.length !== 0}
          listLink={getLink(list)}
        />

        {/* Let user reorder lists */}
        <div className="flex gap-2">
          <button
            disabled={disabled.down}
            className={`${disabled.down ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("down", list.slug)}
          >
            <FaChevronDown size={20} className="text-content" />
          </button>
          <button
            disabled={disabled.up}
            className={`${disabled.up ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("up", list.slug)}
          >
            <FaChevronUp size={20} className="text-content" />
          </button>
        </div>
      </div>

      {list.listItems?.length > 0 ? (
        <HorizontalScrollableContianer
          isCollapsed={isCollapsed}
          id={list.slug}
          data={list}
        >
          {list.listItems.slice(0, 24).map((item) => (
            <MediaCard
              key={`${item.media.tmdbId}-${item.media.type}`}
              listItem={item}
              info={
                <MediaCardPosterInfo
                  title={item.media.title}
                  tmdbId={item.media.tmdbId}
                  type={item.media.type}
                  releaseDate={item.media.releaseDate}
                />
              }
            />
          ))}
        </HorizontalScrollableContianer>
      ) : (
        list.listItems.length === 0 && (
          <EmptyUserList type={list.type} isCollapsed={isCollapsed} />
        )
      )}
    </section>
  );
}
