import getUserLists from "../api/getUserLists";
import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";

export default function useGetUserLists() {
  const { user } = useAuth();
  console.log("User: ", user);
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
  });

  return { userLists: userLists?.data, isError, error, isLoading };
}
