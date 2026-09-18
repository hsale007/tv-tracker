import { useParams, data } from "react-router";
import { useDiscoverList } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MultiPageListItems from "../components/lists/MultiPageListItems";
import useUserLists from "../hooks/useUserLists";
import { removeDuplicates } from "../utils/mergeAndDedupe";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const discoverList = useDiscoverList(type, listName);
  const userLists = useUserLists();

  if (discoverList.isLoading || userLists.isLoading)
    return <LoadingSpinnerPage />;

  if (discoverList.isError && discoverList.error?.status === 404)
    throw data(
      { message: discoverList.error.message || "List not found" },
      { status: 404 },
    );

  console.log(discoverList.data?.pages.flatMap((page) => page.data.listItems));
  console.log(
    removeDuplicates(
      discoverList.data?.pages.flatMap((page) => page.data.listItems),
    ),
  );
  return (
    <div className="flex flex-col max-w-list-page mx-auto gap-4 mt-7">
      <h2 className="text-3xl font-heading text-primary font-bold ml-10">
        {discoverList.data?.pages[0].data.title}
      </h2>
      <MultiPageListItems
        listData={{
          listItems:
            removeDuplicates(
              discoverList.data?.pages.flatMap((page) => page.data.listItems),
            ) ?? [],
          isLoading: discoverList.isLoading,
          fetchNextPage: discoverList.fetchNextPage,
          hasNextPage: discoverList.hasNextPage,
          isFetchingNextPage: discoverList.isFetchingNextPage,
        }}
        userLists={userLists.data?.data}
      />
    </div>
  );
}
