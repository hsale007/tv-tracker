import getUserLists from "../api/userLists";
import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";

export default function useUserLists() {
  const { data: user } = useAuth();
  const {
    data: userLists,
    isError,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    staleTime: 1000 * 60 * 5,
    enabled: user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });

  return { data: userLists?.data, isError, error, isLoading };
}
