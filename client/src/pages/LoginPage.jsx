import LoginForm from "../components/forms/LoginForm";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { useLogin } from "../hooks/useMutateUser";

export default function LoginPage() {
  const { mutate: loginUser, error, isPending } = useLogin();
  const userAuth = useAuthRedirect();

  if (userAuth.isLoading) return <LoadingSpinnerPage />;

  return (
    <>
      {userAuth.isLoading ? (
        <LoadingSpinnerPage />
      ) : (
        <LoginForm
          loginUser={(data) => loginUser(data)}
          isPending={isPending}
          serverError={error}
        />
      )}
    </>
  );
}
