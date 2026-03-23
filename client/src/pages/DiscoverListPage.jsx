import { useParams } from "react-router";
import SingleListResults from "../components/SingleListResults";
import useUserLists from "../hooks/useUserLists";
import { useDiscoverList } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useEffect, useRef, useState } from "react";
import mergeAndDedupe from "../utils/mergeAndDedupe";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [listItems, setListItems] = useState([]);
  const loadingRef = useRef(false);
  const { data: userLists } = useUserLists();

  const {
    data: discoverList,
    isLoading,
    error,
  } = useDiscoverList(type, listName, page);

  useEffect(() => {
    if (isLoading || !discoverList) return;

    setListItems((prevItems) =>
      mergeAndDedupe(prevItems, discoverList?.data.listItems),
    );
    setHasMore(discoverList?.data.hasMore ? discoverList?.data.hasMore : false);
    loadingRef.current = false;
  }, [isLoading, discoverList]);

  if (isLoading && page === 1) return <LoadingSpinnerPage />;

  function fetchNextPage() {
    if (!hasMore || isLoading) return;
    setPage((prevPage) => {
      return prevPage + 1;
    });
  }

  if (!isLoading && error?.status === 404)
    throw new Response("Not Found", { status: 404 });

  return (
    <div className="min-h-screen flex flex-col max-w-list-page mx-auto gap-4 mt-7">
      <h2 className="text-2xl font-heading text-primary font-bold ml-14">
        {discoverList?.data.title}
      </h2>
      {listItems.length !== 0 && (
        <SingleListResults
          list={listItems}
          userLists={userLists.data?.data}
          fetchNextPage={hasMore || isLoading ? fetchNextPage : null}
          loadingRef={loadingRef}
        />
      )}
    </div>
  );
}
