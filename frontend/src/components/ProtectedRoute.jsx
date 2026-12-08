import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {

    // Get the user's login information
    const token = sessionStorage.getItem("token");
    const role = sessionStorage.getItem("role");

    // Redirect users who are not logged in
    if(!token)
    {
        return <Navigate to="/login" replace />;
    }

    // Redirect users with an invalid or missing role
    if(role !== "APP_USER" && role !== "ADMIN")
    {
        return <Navigate to="/login" replace />;
    }

    // Redirect users who do not have the required role
    if(role !== allowedRole)
    {
        if(role === "ADMIN")
        {
            return <Navigate to="/admin/dashboard" replace />;
        }

        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

export default ProtectedRoute;
