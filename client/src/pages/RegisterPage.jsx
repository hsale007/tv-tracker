import { useMutation, useQueryClient } from "@tanstack/react-query";
import RegisterForm from "../components/RegisterForm";
import { useContext, useState } from "react";
import { UserContext } from "../contexts/UserContext";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router";

export default function RegisterPage() {
  const [serverError, setServerError] = useState(null);
  const { setUser } = useContext(UserContext);
  const { isLoading } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mutate: registerUser, isPending } = useMutation({
    mutationFn: async (formData) => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      console.log("Resoponse is: ", response);
      const data = response.status !== 500 && (await response.json());
      if (!response.ok) {
        const error = new Error(
          data?.message || "Something went wrong. Please try again later",
        );
        error.status = response.status || 500;
        throw error;
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "whoami"], data.data);
      console.log(data);
      setUser(data.data);
      //   navigate("/", {
      //     replace: true,
      //   });
    },
    onError: (error) => {
      if (error.status) setServerError(error);
      else
        setServerError(
          new Error("Something went wrong. Please try again later"),
        );
      console.error(error);
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });

  if (isLoading) return <LoadingSpinnerPage />;

  return (
    <div>
      <RegisterForm
        registerUser={(formData) => registerUser(formData)}
        serverError={serverError}
        setServerError={setServerError}
        isPending={isPending}
      />
    </div>
  );
}
