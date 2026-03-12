import { useQuery } from "@tanstack/react-query";
import DiscoverListRow from "../components/DiscoverListRow";

export default function DiscoverPage() {
  const { data } = useQuery({
    queryKey: ["discover lists"],
    queryFn: async () => {
      const response = await fetch("api/discovery");
      return await response.json();
    },
    staleTime: Infinity,
  });

  console.log(data);

  return (
    <div className=" flex flex-col items-center max-w-[2000px] px-10 mx-auto mt-8 ">
      {data?.data.map((list) => (
        <DiscoverListRow key={list.title} list={list} />
      ))}
    </div>
  );
}
