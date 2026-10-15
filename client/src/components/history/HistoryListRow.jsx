import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../shared/HorizontalScrollableContainer.jsx";
import MediaCard from "../media/MediaCard/MediaCard.jsx";
import EmptyUserList from "../shared/EmptyUserList.jsx";
import ListRowHeader from "../shared/ListRowHeader.jsx";

export default function HistoryListRow({
  history,
  localStorageKey,
  userLists,
  getLink,
}) {
  const items = history?.historyItems;
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    "history",
  );
  if (isCollapsed === null) return null;

  return (
    <div className="flex flex-col mx-auto mt-8 gap-5 max-w-list-rows w-full ">
      <div className="flex flex-col gap-2 group/row w-full px-15">
        <ListRowHeader
          title={"Recently Watched"}
          link={"/"}
          hasItems={history.historyItems.length !== 0}
          isCollapsed={isCollapsed}
          toggleCollapsed={toggleCollapsed}
        />
        {!items || items.length === 0 ? (
          <EmptyUserList type={"history"} isCollapsed={isCollapsed} />
        ) : (
          <HorizontalScrollableContainer
            key="history"
            isCollapsed={isCollapsed}
            data={history}
            type={"episode"}
          >
            {history.historyItems.map((item) => {
              console.log(item);
              return (
                <MediaCard
                  key={`history-${item.id}`}
                  item={item}
                  userLists={userLists}
                  type={"history"}
                />
              );
            })}
          </HorizontalScrollableContainer>
        )}
      </div>
    </div>
  );
}
