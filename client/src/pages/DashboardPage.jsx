import DiscoverListRow from "../components/DiscoverListRow";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useLocation } from "react-router";

export default function DashboardPage() {
  const { data: userLists, isLoading } = useUserLists();
  const location = useLocation();

  return (
    <>
      {isLoading || !userLists ? (
        <LoadingSpinnerPage />
      ) : (
        <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
          {userLists?.map((list) => (
            <DiscoverListRow
              key={list.title}
              list={list}
              userLists={userLists}
              getLink={(list) => `/me/${list.slug}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
