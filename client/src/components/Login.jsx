import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { startAuthentication } from "@simplewebauthn/browser";
import { MdOutlineAlternateEmail, MdLogin } from "react-icons/md";
import { FaFingerprint, FaShieldAlt, FaKey } from "react-icons/fa";
import { LuEye, LuEyeOff } from "react-icons/lu";
import config from "../config";
import OTPModal from "./OTPModal";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState("passkey"); // "passkey" or "password"
  const [isLoading, setIsLoading] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFAData, setTwoFAData] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const url = config.apiUrl;
    
    try {
      if (loginMethod === "password") {
        // Traditional password login
        const response = await axios.post(`${url}/login`, { email, password });
        
        // Check if 2FA is required
        if (response.data.data?.requires2FA) {
          setTwoFAData({
            userId: response.data.data.userId,
            method: response.data.data.method,
          });
          setShow2FAModal(true);
          setIsLoading(false);
          return;
        }
        
        if (response.data.data) {
          const userData = response.data.data;
          localStorage.setItem("userId", userData._id || email);
          localStorage.setItem("username", userData.username || email.split("@")[0]);
          
          // Dispatch custom event to update header
          window.dispatchEvent(new Event("authChange"));
          
          showSuccessToast("Login successful! Redirecting...");
          
          setTimeout(() => {
            navigate("/dashboard");
          }, 1000);
        }
      } else {
        // Passkey login
        const response = await axios.post(`${url}/login-challenge`, { email });
        const { options } = response.data;

        const authenticationResult = await startAuthentication({ ...options });
        const verificationResponse = await axios.post(`${url}/login-verify`, {
          email,
          credential: authenticationResult,
        });
        
        // Check if 2FA is required
        if (verificationResponse.data.data?.requires2FA) {
          setTwoFAData({
            userId: verificationResponse.data.data.userId,
            method: verificationResponse.data.data.method,
          });
          setShow2FAModal(true);
          setIsLoading(false);
          return;
        }
        
        if (verificationResponse.data.data.verificationResult.verified) {
          const userData = verificationResponse.data.data;
          localStorage.setItem("userId", userData.user?._id || email);
          localStorage.setItem("username", userData.user?.username || email.split("@")[0]);
          
          // Dispatch custom event to update header
          window.dispatchEvent(new Event("authChange"));
          
          showSuccessToast("Login successful! Redirecting...");
          
          setTimeout(() => {
            navigate("/dashboard");
          }, 1000);
        } else {
          showErrorToast("Login verification failed");
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      let errorMessage = "An error occurred during login";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showErrorToast(errorMessage);
      setIsLoading(false);
    }
  };

  const handle2FASuccess = () => {
    // Close modal
    setShow2FAModal(false);
    
    // Store user data
    localStorage.setItem("userId", twoFAData.userId);
    localStorage.setItem("username", email.split("@")[0]);
    
    // Dispatch custom event to update header
    window.dispatchEvent(new Event("authChange"));
    
    showSuccessToast("Login successful! Redirecting...");
    
    setTimeout(() => {
      navigate("/dashboard");
    }, 1000);
  };

  const handle2FACancel = () => {
    setShow2FAModal(false);
    setTwoFAData(null);
    setIsLoading(false);
  };

  const showSuccessToast = (message) => {
    const successDiv = document.createElement("div");
    successDiv.className = "fixed top-4 right-4 z-50 p-4 bg-green-500 text-white rounded-lg shadow-lg animate-bounce";
    successDiv.textContent = `✓ ${message}`;
    document.body.appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
  };

  const showErrorToast = (message) => {
    const errorDiv = document.createElement("div");
    errorDiv.className = "fixed top-4 right-4 z-50 p-4 bg-red-500 text-white rounded-lg shadow-lg flex items-center space-x-2";
    errorDiv.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg><span>${message}</span>`;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-16 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/50">
              <FaShieldAlt className="text-4xl text-white" />
            </div>
          </div>
          <h1 className="mb-2 text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            Welcome Back
          </h1>
          <p className="text-gray-400">Sign in with your passkey to continue</p>
        </div>

        {/* Login Form */}
        <div className="p-8 border shadow-2xl rounded-2xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          {/* Login Method Toggle */}
          <div className="flex p-1 mb-6 space-x-1 rounded-lg bg-slate-900/50">
            <button
              type="button"
              onClick={() => setLoginMethod("passkey")}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                loginMethod === "passkey"
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <FaFingerprint className="text-lg" />
              <span>Passkey</span>
            </button>
            <button
              type="button"
              onClick={() => setLoginMethod("password")}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                loginMethod === "password"
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <FaKey className="text-lg" />
              <span>Password</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  name="email"
                  id="email"
                  value={email}
                  className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                  placeholder="Enter your email"
                  required
                  disabled={isLoading}
                />
                <span className="absolute inset-y-0 grid px-4 end-0 place-content-center">
                  <MdOutlineAlternateEmail className="text-xl text-gray-400" />
                </span>
              </div>
            </div>

            {loginMethod === "password" && (
              <div>
                <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    onChange={(e) => setPassword(e.target.value)}
                    name="password"
                    id="password"
                    value={password}
                    className="w-full px-4 py-3 text-white transition-all duration-300 border rounded-lg bg-slate-900/50 border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pe-12"
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 grid px-4 end-0 place-content-center"
                  >
                    {showPassword ? (
                      <LuEyeOff className="text-xl text-gray-400 hover:text-white transition-colors" />
                    ) : (
                      <LuEye className="text-xl text-gray-400 hover:text-white transition-colors" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              className="flex items-center justify-center w-full px-6 py-3 space-x-2 font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 hover:shadow-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="w-5 h-5 mr-3 -ml-1 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  {loginMethod === "passkey" ? (
                    <FaFingerprint className="text-xl" />
                  ) : (
                    <FaKey className="text-xl" />
                  )}
                  <span>
                    {loginMethod === "passkey" ? "Login with Passkey" : "Login with Password"}
                  </span>
                  <MdLogin className="text-xl" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 text-gray-400 bg-slate-800">or</span>
            </div>
          </div>

          {/* Register Link */}
          <p className="text-center text-gray-400">
            Don&apos;t have an account?{" "}
            <Link 
              to="/register" 
              className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
            >
              Create one now
            </Link>
          </p>
        </div>

        {/* Security Badge */}
        <div className="flex items-center justify-center mt-6 space-x-2 text-sm text-gray-400">
          <FaShieldAlt className="text-green-500" />
          <span>Secured with WebAuthn technology</span>
        </div>
      </div>

      {/* 2FA Modal */}
      {show2FAModal && twoFAData && (
        <OTPModal
          userId={twoFAData.userId}
          method={twoFAData.method}
          onSuccess={handle2FASuccess}
          onCancel={handle2FACancel}
        />
      )}
    </div>
  );
};

export default Login;
