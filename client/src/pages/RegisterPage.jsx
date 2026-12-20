import RegisterForm from "../components/auth/RegisterForm";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { useAuthRedirect } from "../hooks/useUserAuth";
import PageTitle from "../components/shared/PageTitle";
import OfflinePage from "./OfflinePage";
import ErrorPage from "./ErrorPage";

export default function RegisterPage() {
  const userAuth = useAuthRedirect();

  if (userAuth.isPaused) return <OfflinePage />;
  if (userAuth.isPending) return <LoadingSpinnerPage />;
  if (userAuth.isError)
    return (
      <div className="[&>div]:absolute [&>div]:inset-0 h-full">
        <ErrorPage
          message="Something went wrong. Please try again."
          onRetry={userAuth.refetch}
          isRetrying={userAuth.isFetching}
        />
      </div>
    );

  return (
    <>
      <PageTitle title={"Create Account"} />
      <RegisterForm />
    </>
  );
}
