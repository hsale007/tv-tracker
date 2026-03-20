import { useParams } from "react-router";
import SingleListResults from "../components/SingleListResults";
import useUserLists from "../hooks/useUserLists";
import { useDiscoverList } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const { data: userLists } = useUserLists();
  const {
    data: discoverList,
    isLoading,
    error,
  } = useDiscoverList(type, listName);
  if (isLoading) return <LoadingSpinnerPage />;

  if (!isLoading && error?.status === 404)
    throw new Response("Not Found", { status: 404 });

  return (
    <div className="min-h-screen flex flex-col max-w-list-page mx-auto gap-4 mt-7">
      <h2 className="text-2xl font-heading text-primary font-bold ml-14">
        {discoverList?.data.title}
      </h2>
      {discoverList && (
        <SingleListResults
          list={discoverList?.data.listItems}
          userLists={userLists.data?.data}
        />
      )}
    </div>
  );
}
