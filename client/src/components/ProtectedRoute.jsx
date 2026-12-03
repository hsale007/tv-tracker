import useUserAuth from "../hooks/useUserAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { errorToast } from "../helpers/toast.jsx";

export default function ProtectedRoute({ children }) {
  const { data: user, isError, isPending } = useUserAuth();
  const navigate = useNavigate();
  const location = useLocation();

  console.log({ user, isPending });

  if (isPending) return <LoadingSpinnerPage />;

  if (user === null) {
    navigate("/login", { state: { from: location } });
    toast.dismiss();
    errorToast(`You must be logged in to view this page`);
    return;
  }

  return children;
}
