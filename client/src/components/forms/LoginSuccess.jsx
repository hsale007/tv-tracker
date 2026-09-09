import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage";
import useAuthRedirect from "../../hooks/useAuthRedirect";

export default function LoginSuccess() {
  const userAuth = useAuthRedirect();

  if (userAuth.isLoading)
    return (
      <div>
        <p className="text-contet text-5xl font-content">Logging in...</p>
        <LoadingSpinnerPage />
      </div>
    );

  return null;
}
