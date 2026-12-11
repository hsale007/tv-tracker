import RegisterForm from "../components/auth/RegisterForm";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useAuthRedirect } from "../hooks/useUserAuth";
import PageTitle from "../components/shared/PageTitle";

export default function RegisterPage() {
  const userAuth = useAuthRedirect();

  if (userAuth.isPending || userAuth.data.data.user)
    return <LoadingSpinnerPage />;

  return (
    <>
      <PageTitle title={"Create Account"} />
      <RegisterForm />
    </>
  );
}
