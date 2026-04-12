import { Link } from "react-router";
import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import { FaChevronCircleRight, FaChevronCircleDown } from "react-icons/fa";
import HorizontalScrollableContainer from "../HorizontalScrollableContainer.jsx";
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

  console.log(history);
  console.log(localStorageKey);
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    "history",
  );
  if (isCollapsed === null) return null;

  return (
    <div className=" flex flex-col px-10 mx-auto mt-8 gap-5 ">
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
            isCollapsed={isCollapsed}
            id={"history"}
            data={history}
            type={"history"}
          >
            {history.historyItems.map((item) => (
              <MediaCard
                key={`history-${item.id}`}
                item={item}
                userLists={userLists}
              />
            ))}
          </HorizontalScrollableContainer>
        )}
      </div>
    </div>
  );
}
