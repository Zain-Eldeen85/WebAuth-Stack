import { Link, useNavigate } from "react-router-dom";
import { FaShieldAlt, FaUserCircle } from "react-icons/fa";
import { MdLogin, MdLogout } from "react-icons/md";
import { useState, useEffect } from "react";

const Header = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");

  // Check login status
  const checkAuthStatus = () => {
    const userId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    setIsLoggedIn(!!userId);
    setUsername(storedUsername || "");
  };

  useEffect(() => {
    // Initial check
    checkAuthStatus();

    // Listen for login/logout events
    const handleAuthChange = () => {
      checkAuthStatus();
    };

    window.addEventListener("authChange", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("authChange", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    setIsLoggedIn(false);
    setUsername("");
    
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event("authChange"));
    
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800">
      <nav className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 transition-all duration-300 bg-indigo-600 rounded-lg group-hover:bg-indigo-700 group-hover:scale-110">
              <FaShieldAlt className="text-2xl text-white" />
            </div>
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              WebAuth
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="px-4 py-2 text-gray-300 transition-all duration-300 rounded-lg hover:text-white hover:bg-slate-800"
            >
              Home
            </Link>

            {isLoggedIn && (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-gray-300 transition-all duration-300 rounded-lg hover:text-white hover:bg-slate-800"
              >
                Dashboard
              </Link>
            )}

            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  className="flex items-center px-4 py-2 space-x-2 text-gray-300 transition-all duration-300 rounded-lg hover:text-white hover:bg-slate-800"
                >
                  <MdLogin className="text-xl" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center px-6 py-2 space-x-2 font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-700 hover:scale-105"
                >
                  <FaUserCircle className="text-xl" />
                  <span>Register</span>
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center px-4 py-2 space-x-2 text-gray-300">
                  <FaUserCircle className="text-xl text-indigo-400" />
                  <span className="font-medium text-white">{username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center px-6 py-2 space-x-2 font-semibold text-white transition-all duration-300 transform bg-red-600 rounded-lg hover:bg-red-700 hover:scale-105"
                >
                  <MdLogout className="text-xl" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;

