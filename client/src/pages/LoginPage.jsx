import LoginForm from "../components/auth/LoginForm";
import PageTitle from "../components/shared/PageTitle";
import { useAuthRedirect } from "../hooks/useUserAuth";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function LoginPage() {
  const userAuth = useAuthRedirect();

  if (userAuth.isPending || userAuth.data.data.user)
    return <LoadingSpinnerPage />;

  return (
    <>
      <PageTitle title={"Sign In"} />
      <LoginForm />
    </>
  );
}
