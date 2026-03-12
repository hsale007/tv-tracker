import MediaCard from "./MediaCard";

export default function SingleListResults({ list }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] px-10 gap-8 mt-8 max-w-full">
      {list.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
      )
    </div>
  );
}
