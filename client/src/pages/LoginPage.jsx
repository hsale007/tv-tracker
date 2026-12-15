import { onlineManager } from "@tanstack/react-query";
import LoginForm from "../components/auth/LoginForm";
import PageTitle from "../components/shared/PageTitle";
import { useAuthRedirect } from "../hooks/useUserAuth";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import OfflinePage from "./OfflinePage";
import ErrorPage from "./ErrorPage";

export default function LoginPage() {
  onlineManager.setOnline(true);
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
      <PageTitle title={"Sign In"} />
      <LoginForm />
    </>
  );
}
