import { useQuery } from "@tanstack/react-query";
import { getUser } from "../api/user";
import { loginToast, successToast } from "../helpers/toast";
import { useLocation, useNavigate } from "react-router";
import { useEffect } from "react";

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
  const userAuth = useUserAuth();
  const location = useLocation();

  const user = userAuth.data?.data?.user;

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
  const userAuth = useUserAuth();

  console.log(location);

  const user = userAuth.data?.data?.user;
  const redirectPath = location.state?.from?.pathname || "/lists/me/lists";

  useEffect(() => {
    if (user) navigate(redirectPath, { replace: true });
  }, [user, redirectPath, navigate]);

  return userAuth;
}
