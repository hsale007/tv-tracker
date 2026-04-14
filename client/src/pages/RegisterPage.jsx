import RegisterForm from "../components/forms/RegisterForm";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useRegister } from "../hooks/useMutateUser";
import useAuthRedirect from "../hooks/useAuthRedirect";

export default function RegisterPage() {
  const { mutate: registerUser, isPending, error } = useRegister();
  const userAuth = useAuthRedirect();

  if (userAuth.isLoading) return <LoadingSpinnerPage />;

  return (
    <div>
      <RegisterForm
        registerUser={(formData) => registerUser(formData)}
        serverError={error}
        isPending={isPending}
      />
    </div>
  );
}
