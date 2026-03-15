import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { useQuery } from "@tanstack/react-query";
import DiscoverListRow from "../components/DiscoverListRow";

export default function DashboardPage() {
  const { user } = useContext(UserContext);
  console.log(user);

  const { data } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: async () => {
      const response = await fetch("/api/lists");
      return await response.json();
    },
  });
  console.log(data);
  return (
    <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
      {data?.data.map((list) => (
        <DiscoverListRow key={list.title} list={list} />
      ))}
    </div>
  );
}
