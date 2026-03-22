import { useLocation, useNavigate } from "react-router";
import useAuth from "./useAuth";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

export default function useAuthRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const userAuth = useAuth();

  useEffect(() => {
    if (userAuth.data?.data) {
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
      console.log(location);
      if (location.pathname !== "/login/success")
        toast(`You are already logged in`, {
          style: {
            borderRadius: "10px",
            background: "#333",
            color: "#fff",
          },
        });
    }
  }, [userAuth.isLoading]);

  return { isLoading: userAuth.isLoading };
}
