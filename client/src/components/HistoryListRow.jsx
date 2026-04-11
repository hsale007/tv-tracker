import useCollapsibleState from "../hooks/useCollapsibleState";
import EmptyUserLists from "./EmptyUserLists";

export default function HistoryListRow({ history, localStorageKey, getLink }) {
  const items = history?.historyItems;

  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    "history",
  );

  return (
    <div className=" flex flex-col px-10 mx-auto mt-8 gap-5 ">
      <div className="flex flex-col gap-2 group/row w-full px-15">
        {items ? <EmptyUserLists type={"history"} /> : null}
      </div>
    </div>
  );
}
