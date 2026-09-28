import useAuth from "../hooks/useAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { errorToast } from "../helpers/toast.jsx";

export default function ProtectedRoute({ children }) {
  const userAuth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!userAuth.isLoading && !userAuth.data?.data?.user) {
      navigate("/login", { state: { from: location } });
      toast.dismiss();
      errorToast(`You must be logged in to view this page`);
    }
  }, [userAuth, location, navigate]);

  return <> {userAuth.isLoading ? <LoadingSpinnerPage /> : children} </>;
}
