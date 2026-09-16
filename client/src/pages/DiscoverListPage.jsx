import { useParams, data } from "react-router";
import { useDiscoverList } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useState } from "react";
import MultiPageListItems from "../components/lists/MultiPageListItems";
import useUserLists from "../hooks/useUserLists";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const [page, setPage] = useState(1);

  const discoverList = useDiscoverList(type, listName, page);
  const userLists = useUserLists();

  if ((discoverList.isLoading && page === 1) || userLists.isLoading)
    return <LoadingSpinnerPage />;

  if (discoverList.isError && discoverList.error?.status === 404)
    throw data(
      { message: discoverList.error.message || "List not found" },
      { status: 404 },
    );

  return (
    <div className="flex flex-col max-w-list-page mx-auto gap-4 mt-7">
      <h2 className="text-3xl font-heading text-primary font-bold ml-10">
        {discoverList.data?.data.title}
      </h2>
      <MultiPageListItems
        listData={{
          listItems: discoverList.data?.data.listItems,
          isLoading: discoverList.isLoading,
          hasMore: discoverList.data?.data.hasMore || false,
        }}
        setPage={setPage}
        userLists={userLists.data?.data}
      />
    </div>
  );
}
