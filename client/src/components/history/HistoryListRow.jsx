import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../shared/HorizontalScrollableContainer.jsx";
import EmptyUserList from "../shared/EmptyUserList.jsx";
import ListRowHeader from "../shared/ListRowHeader.jsx";
import HistoryCard from "./HistoryCard.jsx";
import { useRef } from "react";
import MediaListsLayout from "../lists/ListRows/MediaListsLayout.jsx";
import MediaListRowLayout from "../lists/ListRows/MediaListRowLayout.jsx";

export default function HistoryListRow({
  historyTitle,
  historyItems,
  historyKey,
  localStorageKey,
}) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    historyKey,
  );

  const scrollToRef = useRef(null);

  if (isCollapsed === null) return null;

  return (
    <MediaListsLayout>
      <MediaListRowLayout
        header={
          <ListRowHeader
            title={historyTitle}
            link={"/"}
            hasItems={historyItems.length !== 0}
            isCollapsed={isCollapsed}
            toggleCollapsed={toggleCollapsed}
          />
        }
      >
        {!historyItems || historyItems.length === 0 ? (
          <EmptyUserList type={historyKey} isCollapsed={isCollapsed} />
        ) : (
          <HorizontalScrollableContainer
            isCollapsed={isCollapsed}
            data={history}
            type={"history"}
            scrollToRef={scrollToRef}
            scrollTargetKey={historyItems[0].id}
          >
            {historyItems.map((item, index) => {
              return (
                <div key={item.id} ref={index === 0 ? scrollToRef : null}>
                  <HistoryCard item={item} type={historyKey} />
                </div>
              );
            })}
          </HorizontalScrollableContainer>
        )}
      </MediaListRowLayout>
    </MediaListsLayout>
  );
}
