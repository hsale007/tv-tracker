import { useQuery } from "@tanstack/react-query";
import { getUser } from "../api/user";
import { loginToast, successToast } from "../helpers/toast";
import { useLocation, useNavigate } from "react-router";

export default function useUserAuth() {
  return useQuery({
    queryKey: ["auth", "whoami"],
    queryFn: getUser,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
    meta: {
      errorMessage:
        "Unable to verify your session. Some features may be temporarily unavailable.",
    },
  });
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

export function useAuthRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isPending, data } = useUserAuth();

  if (data?.data?.user) {
    navigate(location.state?.from?.pathname || "/lists/me/lists", {
      replace: true,
    });
    if (location.pathname !== "/login/success")
      successToast(`You are already logged in`, null);
  }

  return { isPending, data };
}
