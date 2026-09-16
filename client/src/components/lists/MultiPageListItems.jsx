import { useEffect, useRef, useState } from "react";
import mergeAndDedupe from "../../utils/mergeAndDedupe";
import SingleListResults from "./SingleListResults";

export default function MultiPageListItems({
  listData,
  setPage,
  userLists,
  resetResults = null,
}) {
  const [hasMore, setHasMore] = useState(true);
  const [listItems, setListItems] = useState([]);
  const loadingRef = useRef(false);
  useEffect(() => {
    if (listData.isLoading || !listData.listItems) return;

    setListItems((prevItems) => mergeAndDedupe(prevItems, listData.listItems));
    setHasMore(listData.hasMore);
    loadingRef.current = false;
  }, [listData.isLoading, listData.listItems]);

  function fetchNextPage() {
    if (!hasMore || listData.isLoading) return;
    setPage((prevPage) => {
      return prevPage + 1;
    });
  }

  useEffect(() => {
    if (resetResults?.current) {
      setListItems([]);
      setPage(1);
      setHasMore(true);
      resetResults.current = false;
    }
  }, [resetResults?.current]);

  return (
    <>
      {listItems.length !== 0 && (
        <SingleListResults
          list={listItems}
          userLists={userLists}
          fetchNextPage={hasMore || listData.isLoading ? fetchNextPage : null}
          loadingRef={loadingRef}
        />
      )}
    </>
  );
}
