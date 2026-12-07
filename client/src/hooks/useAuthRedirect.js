import { useLocation, useNavigate } from "react-router";
import useUserAuth from "./useUserAuth";
import { useEffect } from "react";
import { successToast } from "../helpers/toast.jsx";

export default function useAuthRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const userAuth = useUserAuth();

  useEffect(() => {
    if (userAuth.data?.data?.user) {
      navigate(location.state?.from?.pathname || "/lists/me/lists", {
        replace: true,
      });
      if (location.pathname !== "/login/success")
        successToast(`You are already logged in`, null);
    }
  }, [userAuth.isLoading]);

  return { isLoading: userAuth.isLoading };
}
