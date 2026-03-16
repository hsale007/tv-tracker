import { useContext, useEffect } from "react";
import getUserLists from "../api/getUserLists";
import { UserListsContext } from "../contexts/UserListsContext";
import { useQuery } from "@tanstack/react-query";

export default function useGetUserLists() {
  const { setUserLists } = useContext(UserListsContext);
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    staleTime: 1000 * 60 * 5,
  });
  useEffect(() => {
    if (!isLoading && !error && data) setUserLists(data.data);
  }, [isLoading, data]);
}
