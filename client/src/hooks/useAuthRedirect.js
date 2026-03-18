import { useLocation, useNavigate } from "react-router";
import useAuth from "./useAuth";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

export default function useAuthRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const userQuery = useAuth();

  useEffect(() => {
    if (userQuery.data) {
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
      toast(`You are already logged in`, {
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
    }
  }, [userQuery.isLoading]);

  return { isLoading: userQuery.isLoading };
}
