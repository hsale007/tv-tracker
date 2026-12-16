import MediaCard from "../../media/MediaCard/MediaCard.jsx";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import useCollapsibleState from "../../../hooks/useCollapsibleState.js";
import HorizontalScrollableContianer from "../../shared/HorizontalScrollableContainer.jsx";
import EmptyUserList from "../../shared/EmptyUserList.jsx";
import ListRowHeader from "../../shared/ListRowHeader.jsx";
import MediaCardPosterInfo from "../../media/MediaCard/MediaCardPosterInfo.jsx";
import MediaListRowLayout from "./MediaListRowLayout.jsx";
import { useRef } from "react";

export default function ListRow({
  list,
  getLink,
  updateRowOrder = null,
  disabled,
  localStorageKey,
  scrollMode = "none",
}) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    list.slug,
  );
  const scrollToRef = useRef(null);
  const canCustomizeListOrder = Boolean(localStorageKey);

  const isUserList = list.type === "watchlist" || list.type === "favorites";
  if (!isUserList && list.listItems?.length === 0) return null;

  return (
    <MediaListRowLayout
      header={
        <>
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
        </>
      }
    >
      {list.listItems?.length > 0 ? (
        <HorizontalScrollableContianer
          isCollapsed={isCollapsed}
          id={list.slug}
          data={list}
          scrollToRef={scrollToRef}
          scrollTargetKey={list.listItems[0].id}
        >
          {list.listItems.slice(0, 24).map((item, index) => (
            <div
              key={`${item.media.tmdbId}-${item.media.type}`}
              ref={index === 0 && scrollMode === "reset" ? scrollToRef : null}
            >
              <MediaCard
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
            </div>
          ))}
        </HorizontalScrollableContianer>
      ) : (
        list.listItems?.length === 0 && (
          <EmptyUserList type={list.type} isCollapsed={isCollapsed} />
        )
      )}
    </MediaListRowLayout>
  );
}
