import LoginForm from "../components/auth/LoginForm";
import { useAuthRedirect } from "../hooks/useUserAuth";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function LoginPage() {
  const userAuth = useAuthRedirect();

  if (userAuth.isLoading) return <LoadingSpinnerPage />;

  return <LoginForm />;
}
