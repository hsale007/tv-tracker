import getUserLists from "../api/userLists";
import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";

export default function useUserLists() {
  const userAuth = useAuth();
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  let map;
  if (!isLoading && data) {
    map = new Map(data.data?.map((list) => [list.slug, list]));
  }

  return { data, isError, error, isLoading, map };
}
