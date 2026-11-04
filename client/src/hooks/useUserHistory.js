import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";
import { getRecentlyWatched } from "../api/userHistory";

export default function useGetRecentlyWatched() {
  const userAuth = useAuth();
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["recently-watched"],
    queryFn: getRecentlyWatched,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });

  return { data, isError, error, isLoading };
}
