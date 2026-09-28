import { useMutation } from "@tanstack/react-query";
import {
  loginUser,
  logoutUser,
  registerUser,
  updateSettings,
} from "../api/user";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { errorToast, successToast } from "../helpers/toast.jsx";

function handleSuccess() {
  const { setUser } = useContext(UserContext);
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();

  return (data) => {
    queryClient.setQueryData(["auth", "whoami"], data);
    setUser(data.data.user);
    navigate(location.state?.from?.pathname || "/", { replace: true });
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
      queryClient.setQueryData(["auth", "whoami"], { data: null });
      queryClient.setQueryData(["user", "lists"], { data: null });
      navigate("/");
      successToast(`Successfully logged out`);
    },
    onError: (error) => {
      console.error(error);
      errorToast(`Error while logging out`);
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

function useUpdateUserSettings() {
  const { mutate, error, isPending } = useMutation({
    mutationFn: updateSettings,
    onError: (error) => console.error(error),
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

export { useLogin, useRegister, useLogout, useUpdateUserSettings };
