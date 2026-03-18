import useAuth from "../hooks/useAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

export default function ProtectedRoute({ children }) {
  const { isLoading, data: user, error, failureCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login", { state: { from: location } });
      toast.dismiss();
      toast(`You must be logged in to view this page`, {
        icon: "🚫",
        style: {
          borderRadius: "10px",
          background: "var(--color-background)",
          color: "var(--color-error)",
          fontFamily: "var(--font-content)",
          fontSize: "1.1rem",
          padding: "10px",
        },
      });
    }
  }, [isLoading, user]);

  return <> {isLoading ? <LoadingSpinnerPage /> : children} </>;
}
