import { useMutation } from "@tanstack/react-query";
import { loginUser, registerUser } from "../api/user";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";

function handleSuccess() {
  const { setUser } = useContext(UserContext);
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();

  return (data) => {
    queryClient.setQueryData(["auth", "whoami"], data.data);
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

export { useLogin, useRegister };
