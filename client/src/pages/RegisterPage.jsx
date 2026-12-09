import RegisterForm from "../components/auth/RegisterForm";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useAuthRedirect } from "../hooks/useUserAuth";

export default function RegisterPage() {
  const userAuth = useAuthRedirect();

  if (userAuth.isLoading) return <LoadingSpinnerPage />;

  return <RegisterForm />;
}
