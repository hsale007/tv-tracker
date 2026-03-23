import { useMutation } from "@tanstack/react-query";
import { loginUser, logoutUser, registerUser } from "../api/user";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { toast } from "react-hot-toast";

function handleSuccess() {
  const { setUser } = useContext(UserContext);
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();

  return (data) => {
    queryClient.setQueryData(["auth", "whoami"], data);
    setUser(data.data);
    navigate(location.state?.from?.pathname || "/");
  };
}

function useLogin() {
  const onAuthSuccess = handleSuccess();
  const { mutate, error, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: onAuthSuccess,
    onError: (error) => console.error(error),
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

function useRegister() {
  const onAuthSuccess = handleSuccess();
  const { mutate, error, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: onAuthSuccess,
    onError: (error) => console.error(error),
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

function useLogout() {
  const { setUser } = useContext(UserContext);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, error, isPending } = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      setUser(null);
      queryClient.removeQueries(["auth", "whoami"]);
      navigate("/");
      toast(`Successfully logged out`, {
        icon: "✔",
        style: {
          borderRadius: "10px",
          background: "var(--color-background)",
          color: "var(--color-content)",
          fontFamily: "var(--font-content)",
          fontSize: "1.1rem",
          padding: "10px 20px",
        },
      });
    },
    onError: (error) => {
      console.error(error);
      toast(`Error while logging out`, {
        style: {
          borderRadius: "10px",
          background: "var(--color-background)",
          color: "var(--color-error)",
          fontFamily: "var(--font-content)",
          fontSize: "1.1rem",
          padding: "10px 20px",
        },
      });
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

export { useLogin, useRegister, useLogout };
