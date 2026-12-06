import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../shared/HorizontalScrollableContainer.jsx";
import EmptyUserList from "../shared/EmptyUserList.jsx";
import ListRowHeader from "../shared/ListRowHeader.jsx";
import HistoryCard from "./HistoryCard.jsx";
import { useRef } from "react";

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
    <div className="flex flex-col mx-auto mt-8 gap-5 max-w-list-rows w-full ">
      <div className="flex flex-col gap-2 group/row w-full px-15">
        <ListRowHeader
          title={historyTitle}
          link={"/"}
          hasItems={historyItems.length !== 0}
          isCollapsed={isCollapsed}
          toggleCollapsed={toggleCollapsed}
        />
        {!historyItems || historyItems.length === 0 ? (
          <EmptyUserList type={historyKey} isCollapsed={isCollapsed} />
        ) : (
          <HorizontalScrollableContainer
            isCollapsed={isCollapsed}
            data={history}
            type={"episode"}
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
      </div>
    </div>
  );
}
