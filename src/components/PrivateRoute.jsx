import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const PrivateRoute = ({ children, role }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const fetchedRole = atob(localStorage.getItem("role") || "");

    // Not logged in
    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    // Role mismatch
    if (role && fetchedRole !== role) {
      navigate("/", { replace: true });
      return;
    }

    // KYC check for normal users
    if (fetchedRole === "user" && user.kyc_status !== "completed") {
      navigate("/merchant-form", { replace: true });
      return;
    }
  }, [navigate, role]);

  // Prevent rendering until checks pass
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const fetchedRole = atob(localStorage.getItem("role") || "");

  if (!token) return null;
  if (role && fetchedRole !== role) return null;
  if (fetchedRole === "user" && user.kyc_status !== "completed") return null;

  return children;
};

export default PrivateRoute;
