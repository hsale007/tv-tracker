import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";
import getUserHistory from "../api/userHistory";

export default function useUserHistory() {
  const userAuth = useAuth();
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: getUserHistory,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });

  return { data, isError, error, isLoading };
}
