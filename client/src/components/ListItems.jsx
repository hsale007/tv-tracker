import ListItem from "./ListItem";

export default function ListItems({ lists }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] px-10 gap-8 mt-8 max-w-full">
      {lists.map((list) => {
        return list.map((item) => <ListItem key={item.id} item={item} />);
      })}
    </div>
  );
}
