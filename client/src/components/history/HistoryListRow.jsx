import { Link } from "react-router";
import useCollapsibleState from "../../hooks/useCollapsibleState.js";
import EmptyUserLists from "../lists/EmptyUserLists.jsx";
import { FaChevronCircleRight, FaChevronCircleDown } from "react-icons/fa";
import HorizontalScrollableContainer from "../HorizontalScrollableContainer.jsx";
import MediaCard from "../media/MediaCard/MediaCard.jsx";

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

  return (
    <div className=" flex flex-col px-10 mx-auto mt-8 gap-5 ">
      <div className="flex flex-col gap-2 group/row w-full px-15">
        {/* Let user collapse/expand list */}
        <div className="flex gap-3">
          <button
            onClick={toggleCollapsed}
            className={`text-content font-heading text-2xl transition-transform ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
          >
            <FaChevronCircleDown size={20} />
          </button>
          <Link
            to={"/"}
            className={`${items?.length === 0 ? "pointer-events-none" : "cursor-pointer"}`}
          >
            <div className="flex gap-3 items-center hover:opacity-75">
              <h2 className="text-2xl text-primary font-heading font-bold">
                History
              </h2>
              <FaChevronCircleRight
                className={`${items?.length === 0 ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
                size={20}
              />
            </div>
          </Link>
        </div>
        {!items || items.length === 0 ? (
          <EmptyUserLists type={"history"} isCollapsed={isCollapsed} />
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
