import { Navigate } from "react-router-dom";
import PropTypes from "prop-types";

// This component prevents authenticated users from accessing login/register pages
const ProtectedAuth = ({ children }) => {
  const userId = localStorage.getItem("userId");
  
  // If user is authenticated, redirect to dashboard
  if (userId) {
    return <Navigate to="/dashboard" replace />;
  }
  
  // If not authenticated, allow access to login/register
  return children;
};

ProtectedAuth.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ProtectedAuth;
