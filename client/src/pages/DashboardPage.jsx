import DiscoverListRow from "../components/DiscoverListRow";
import useGetUserLists from "../hooks/useGetUserLists";

export default function DashboardPage() {
  const { userLists } = useGetUserLists();

  return (
    <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
      {userLists?.map((list) => (
        <DiscoverListRow
          key={list.title}
          list={list}
          userLists={userLists}
          getLink={(list) => `/me/${list.slug}`}
        />
      ))}
    </div>
  );
}
