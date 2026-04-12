import { useCollectionList } from "../../../../hooks/useDiscover.js";
import LoadingSpinner from "../../../LoadingSpinner.jsx";
import CollectionListRow from "./CollectionListRow.jsx";

export default function CollectionList({ collection, userLists, slug }) {
  const collectionList = useCollectionList(collection.id);

  if (collectionList.isLoading)
    return (
      <div className="flex justify-center">
        <LoadingSpinner />
      </div>
    );

  if (!collectionList.data || collectionList.error) return null;

  const list = collectionList.data?.data;
  return (
    <>
      {list && list.listItems.length > 0 ? (
        <CollectionListRow list={list} userLists={userLists} slug={slug} />
      ) : null}
    </>
  );
}
