import { useQuery } from "@tanstack/react-query";
import DiscoverListRow from "../components/DiscoverListRow";
import useGetUserLists from "../hooks/useGetUserLists";
import { useContext } from "react";
import { UserListsContext } from "../contexts/UserListsContext";

export default function DiscoverPage() {
  const { data } = useQuery({
    queryKey: ["discover lists"],
    queryFn: async () => {
      const response = await fetch("/api/discovery");
      return await response.json();
    },
    staleTime: 0,
  });
  useGetUserLists();
  const { userLists } = useContext(UserListsContext);
  console.log(userLists);

  return (
    <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
      {data?.data.map((list) => (
        <DiscoverListRow key={list.title} list={list} />
      ))}
    </div>
  );
}
