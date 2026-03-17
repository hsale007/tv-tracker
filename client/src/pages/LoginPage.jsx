import { useNavigate } from "react-router";
import LoginForm from "../components/LoginForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAuth from "../hooks/useAuth";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../contexts/UserContext";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useLocation } from "react-router";
import { toast } from "react-hot-toast";

export default function LoginPage() {
  const [serverError, setServerError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const userQuery = useAuth();
  const { setUser } = useContext(UserContext);
  console.log(location);

  useEffect(() => {
    console.log(userQuery);
    if (userQuery.data) {
      navigate(location.state?.pathname || "/", { replace: true });
      toast(`You are already logged in`, {
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
    }
  }, [userQuery.isLoading]);

  const {
    mutate: loginUser,
    error,
    isPending,
  } = useMutation({
    mutationFn: async (formData) => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(formData),
      });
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
      setUser(data.data);
      navigate(location.state?.pathname || "/");
    },

    onError: (error) => {
      // if (error.status) setServerError(error);
      // else
      //   setServerError(
      //     new Error("Something went wrong. Please try again later"),
      //   );
      // console.error(error);
    },
    retry: (failureCount, error) => error.status >= 500 && failureCount < 3,
  });

  if (error) console.error("Error Status: ", error?.status);

  return (
    <>
      {userQuery.isLoading ? (
        <LoadingSpinnerPage />
      ) : (
        <LoginForm
          submitForm={(data) => loginUser(data)}
          isPending={isPending}
          serverError={serverError}
          setServerError={setServerError}
        />
      )}
    </>
  );
}
