import useUserAuth from "../hooks/useUserAuth.js";
import { Navigate, useLocation } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { toast } from "react-hot-toast";
import { errorToast } from "../helpers/toast.jsx";
import { useEffect } from "react";
import ErrorPage from "../pages/ErrorPage.jsx";
import OfflinePage from "../pages/OfflinePage.jsx";

export default function ProtectedRoute({ children }) {
  const userAuth = useUserAuth();
  const location = useLocation();
  const user = userAuth.data?.data?.user;
  useEffect(() => {
    if (user === null) {
      toast.dismiss();
      errorToast({ message: `You must be logged in to view this page` });
    }
  }, [user]);

  console.log({ userAuth });

  if (userAuth.isPaused && !userAuth.data) return <OfflinePage />;
  if (userAuth.isPending && !userAuth.isFetched) return <LoadingSpinnerPage />;
  if (userAuth.isError && !userAuth.data)
    return <ErrorPage message="Could not do this" />;

  if (user === null) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
