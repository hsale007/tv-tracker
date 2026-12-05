import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../shared/HorizontalScrollableContainer.jsx";
import EmptyUserList from "../shared/EmptyUserList.jsx";
import ListRowHeader from "../shared/ListRowHeader.jsx";
import HistoryCard from "./HistoryCard.jsx";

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
          <EmptyUserList type={"history"} isCollapsed={isCollapsed} />
        ) : (
          <HorizontalScrollableContainer
            key="recently-watched"
            isCollapsed={isCollapsed}
            data={history}
            type={"episode"}
          >
            {historyItems.map((item) => {
              return (
                <HistoryCard key={item.id} item={item} type={historyKey} />
              );
            })}
          </HorizontalScrollableContainer>
        )}
      </div>
    </div>
  );
}
