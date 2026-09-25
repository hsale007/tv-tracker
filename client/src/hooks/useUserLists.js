import getUserLists from "../api/userLists";
import { useQuery } from "@tanstack/react-query";

export default function useUserLists() {
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => error.status !== 401 && failureCount < 3,
  });

  return { data, isError, error, isLoading };
}
