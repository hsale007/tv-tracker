import DiscoverListRow from "../components/DiscoverListRow";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function DashboardPage() {
  const { data: userLists, isLoading } = useUserLists();

  return (
    <>
      {isLoading || !userLists ? (
        <LoadingSpinnerPage />
      ) : (
        <div className=" flex flex-col max-w-list-rows px-10 mx-auto mt-8 ">
          {userLists?.map((list) => (
            <DiscoverListRow
              key={list.title}
              list={list}
              userLists={userLists}
              getLink={(list) => `/lists/me/${list.slug}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
