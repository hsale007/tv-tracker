import MediaCard from "./MediaCard";

export default function SingleListResults({ list, userLists }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] px-10 gap-8 max-w-full">
      {list.map((item) => (
        <MediaCard key={item.id} item={item} userLists={userLists} />
      ))}
      )
    </div>
  );
}
