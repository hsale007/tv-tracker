import { useQuery } from "@tanstack/react-query";
import { getUser } from "../api/user";
import { loginToast } from "../helpers/toast";
import { useLocation } from "react-router";

export default function useUserAuth() {
  const { data, isLoading, isError, isPending, error } = useQuery({
    queryKey: ["auth", "whoami"],
    queryFn: getUser,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
  });

  return { isLoading, isPending, isError, data, error };
}

export function useRequireAuth() {
  const { data: user } = useUserAuth();
  const location = useLocation();

  return () => {
    if (user === null) {
      loginToast(location);
      return true;
    }
    return false;
  };
}
