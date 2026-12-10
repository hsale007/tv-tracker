import useUserAuth from "../hooks/useUserAuth.js";
import { Navigate, useLocation } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { toast } from "react-hot-toast";
import { errorToast } from "../helpers/toast.jsx";
import { useEffect } from "react";

export default function ProtectedRoute({ children }) {
  const { data: user, isError, isPending } = useUserAuth();
  const location = useLocation();

  useEffect(() => {
    if (user === null) {
      toast.dismiss();
      errorToast({ message: `You must be logged in to view this page` });
    }
  }, [user]);

  if (isPending) return <LoadingSpinnerPage />;

  if (user === null) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
