import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useContext } from "react";
import { UserContext } from "../contexts/UserContext";

export default function useAuth() {
  const { setUser } = useContext(UserContext);
  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["auth", "whoami"],
    queryFn: async () => {
      const response = await fetch("/api/auth/whoami");
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(
          response.message || "Something went wrong. Please try again.",
        );
        error.status = response.status;
        throw error;
      }
      return data;
    },
    staleTime: 1000 * 60 * 10,
    refetchOnMount: false,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });

  useEffect(() => {
    if (!isLoading && !error && user) setUser(user.data);
  }, [user]);

  return { isLoading, isError, user, error };
}
