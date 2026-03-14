import { useNavigate } from "react-router";
import LoginForm from "../components/LoginForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAuth from "../hooks/useAuth";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useLocation } from "react-router";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isLoading } = useAuth();
  const { setUser } = useContext(UserContext);
  const { mutate: loginUser, error } = useMutation({
    mutationFn: async (formData) => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(data.message || "Something went wrong");
        error.status = response.status;
        throw error;
      }
      queryClient.setQueryData(["auth", "whoami"], data.data);
      return data;
    },
    onSuccess: (data) => {
      setUser(data.data);
      navigate(location.state?.from?.pathname || "/");
    },

    onError: (error) => {
      console.error(error);
    },
  });

  if (isLoading) return <LoadingSpinnerPage />;

  if (error) console.log("Error Status: ", error?.status);

  return (
    <>
      <LoginForm submitForm={(data) => loginUser(data)} />
    </>
  );
}
