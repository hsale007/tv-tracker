import { useQuery } from "@tanstack/react-query";
import DiscoverListRow from "../components/DiscoverListRow";
import useGetUserLists from "../hooks/useGetUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function DiscoverPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["discover lists"],
    queryFn: async () => {
      const response = await fetch("/api/discovery");
      return await response.json();
    },
    staleTime: 0,
  });
  const { userLists } = useGetUserLists();
  if (isLoading) return <LoadingSpinnerPage />;

  return (
    <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
      {data?.data.map((list) => (
        <DiscoverListRow
          key={list.title}
          list={list}
          userLists={userLists}
          getLink={(list) => `/discover/${list.slug}`}
        />
      ))}
    </div>
  );
}
