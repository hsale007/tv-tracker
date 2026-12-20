import { useMutation } from "@tanstack/react-query";
import {
  loginUser,
  logoutUser,
  registerUser,
  updateSettings,
} from "../api/user";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { errorToast, successToast } from "../helpers/toast.jsx";

function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => queryClient.setQueryData(["auth", "whoami"], data),
    onError: undefined,
  });
}

function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => queryClient.setQueryData(["auth", "whoami"], data),
    onError: undefined,
  });
}

function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, error, isPending } = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.clear();
      navigate("/");
      successToast(`Successfully logged out`);
    },
    onError: (error) => {
      errorToast({ message: `Error while logging out` });
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

function useUpdateUserSettings() {
  const queryClient = useQueryClient();
  const { mutate, error, isPending } = useMutation({
    mutationFn: updateSettings,
    onSuccess: (response) => {
      const { userSettings } = response?.data || {};
      if (!userSettings) return;
      queryClient.setQueryData(["auth", "whoami"], (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          data: { user: { ...prev.data.user, userSettings } },
        };
      });
    },
    onError: (error) => {
      errorToast({ message: `Error while updating settings` });
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });
  return { mutate, error, isPending };
}

export { useLogin, useRegister, useLogout, useUpdateUserSettings };
