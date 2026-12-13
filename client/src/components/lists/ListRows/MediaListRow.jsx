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
  updateRowOrder = null,
  disabled,
  localStorageKey,
}) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    list.slug,
  );

  const canCustomizeListOrder = Boolean(localStorageKey);

  const isUserList = list.type === "watchlist" || list.type === "favorites";
  if (!isUserList && list.listItems?.length === 0) return null;

  return (
    <section className="flex flex-col gap-2 group/row">
      <div className="flex gap-3 items-center justify-between">
        <ListRowHeader
          title={list.title}
          toggleCollapsed={toggleCollapsed}
          isCollapsed={isCollapsed}
          hasItems={list.listItems.length !== 0}
          listLink={getLink(list)}
        />

        {/* Let user reorder lists */}
        {updateRowOrder && (
          <div className="flex gap-2">
            <button
              disabled={disabled.down || !canCustomizeListOrder}
              className="disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer opacity-100"
              onClick={() => updateRowOrder("down", list.slug)}
            >
              <FaChevronDown className="text-content size-4 sm:size-5" />
            </button>
            <button
              disabled={disabled.up || !canCustomizeListOrder}
              className="disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer opacity-100"
              onClick={() => updateRowOrder("up", list.slug)}
            >
              <FaChevronUp className="text-content size-4 sm:size-5" />
            </button>
          </div>
        )}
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
        list.listItems?.length === 0 && (
          <EmptyUserList type={list.type} isCollapsed={isCollapsed} />
        )
      )}
    </section>
  );
}
