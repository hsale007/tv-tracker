import { useQuery } from "@tanstack/react-query";
import { useEffect, useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { getUser } from "../api/user";
import { UserSettingsContext } from "../contexts/UserSettings";
import { loginToast } from "../helpers/toast";
import { useLocation } from "react-router";

export default function useUserAuth() {
  const { setUser } = useContext(UserContext);
  const { userSettings, setUserSettings } = useContext(UserSettingsContext);
  const { data, isLoading, isError, isPending, error } = useQuery({
    queryKey: ["auth", "whoami"],
    queryFn: getUser,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
  });

  useEffect(() => {
    if (!isLoading && !error && data) {
      setUser(data.data?.user);
      if (!userSettings) setUserSettings(data.data?.settings);
    }
  }, [data]);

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
