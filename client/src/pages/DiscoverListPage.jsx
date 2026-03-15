import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import SingleListResults from "../components/SingleListResults";
import { useEffect } from "react";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const queryClient = useQueryClient();
  const { error, data } = useQuery({
    queryKey: ["discover", `${type}`, `${listName}`],
    queryFn: async () => {
      console.log(`Fetching api/discovery/${type}/${listName}`);
      const response = await fetch(`/api/discovery/${type}/${listName}`);
      return await response.json();
    },
    staleTime: Infinity,
  });

  console.log(queryClient.getQueryCache().getAll());
  console.log("Error: ", error);
  console.log("Data: ", data);
  return (
    <div className="min-h-screen flex flex-col max-w-[1600px] mx-auto gap-4 mt-7">
      <h2 className="text-2xl text-white font-bold ml-14">
        {data?.data.title}
      </h2>
      {data && <SingleListResults list={data?.data.listItems} />}
    </div>
  );
}
