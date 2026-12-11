import { Navigate } from "react-router";
import { useAuthRedirect } from "../hooks/useUserAuth";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import PageTitle from "../components/shared/PageTitle";

export default function LoginSuccess() {
  const userAuth = useAuthRedirect();

  if (userAuth.isPending)
    return (
      <>
        <PageTitle title={"Signing In..."} />
        <div className="flex flex-col gap-2 justify-center items-center">
          <p className="text-auth-content text-xl sm:text-2xl tracking-wider font-content">
            Logging in...
          </p>
          <LoadingSpinnerPage />
        </div>
      </>
    );

  if (!userAuth?.data?.data?.user) return <Navigate to={`/login`} replace />;
}
