import MediaCard from "../../MediaCard/MediaCard.jsx";
import useCollapsibleState from "../../../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../../../shared/HorizontalScrollableContainer.jsx";
import ListRowHeader from "../../../shared/ListRowHeader.jsx";

export default function CollectionListRow({ list, mediaLibrary, slug }) {
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "collection",
  );
  if (isCollapsed === null) return null;
  console.log({ list });
  return (
    <div className="flex flex-col gap-2 group/row w-full">
      <ListRowHeader
        title={list.title || "Collection"}
        hasItems={list.listItems.length !== 0}
        isCollapsed={isCollapsed}
        toggleCollapsed={toggleCollapsed}
      />

      <HorizontalScrollableContainer
        isCollapsed={isCollapsed}
        id={slug}
        data={list}
        type={"media"}
      >
        {list.listItems.map((listItem) => (
          <MediaCard
            key={`${list.title}-${listItem.media.tmdbId}`}
            listItem={listItem}
            mediaLibrary={mediaLibrary}
          />
        ))}
      </HorizontalScrollableContainer>
    </div>
  );
}
