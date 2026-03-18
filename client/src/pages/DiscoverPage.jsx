import DiscoverListRow from "../components/DiscoverListRow";
import { useDiscoverLists } from "../hooks/useDiscover";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function DiscoverPage() {
  const { data: userLists } = useUserLists();
  const { data: discoverLists, isLoading, error } = useDiscoverLists();
  if (isLoading) return <LoadingSpinnerPage />;

  return (
    <div className=" flex flex-col max-w-list-rows px-10 mx-auto mt-8 ">
      {discoverLists?.data.map((list) => (
        <DiscoverListRow
          key={list.title}
          list={list}
          userLists={userLists}
          getLink={(list) => `/discover/${list.slug}`}
        />
      ))}
    </div>
  );
}
