import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserCircle, FaShieldAlt, FaFingerprint, FaCheckCircle, FaExclamationTriangle, FaPlus, FaMobileAlt, FaQrcode, FaTrash } from "react-icons/fa";
import { MdSecurity, MdVerified } from "react-icons/md";
import axios from "axios";
import { startRegistration } from "@simplewebauthn/browser";
import config from "../config";
import TwoFactorAuthSettings from "../components/TwoFactorAuthSettings";

const Dashboard = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState("");
  const [hasPasskey, setHasPasskey] = useState(null);
  const [isAddingPasskey, setIsAddingPasskey] = useState(false);
  const [showPasskeyPrompt, setShowPasskeyPrompt] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [isRemovingPasskey, setIsRemovingPasskey] = useState(false);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    
    if (!storedUserId) {
      navigate("/login");
    } else {
      setUserId(storedUserId);
      setUsername(storedUsername || "User");
      checkPasskeyStatus(storedUserId);
    }
  }, [navigate]);

  const checkPasskeyStatus = async (userId) => {
    try {
      const response = await axios.get(`${config.apiUrl}/passkey-status/${userId}`);
      setHasPasskey(response.data.data.hasPasskey);
      if (!response.data.data.hasPasskey) {
        setShowPasskeyPrompt(true);
      }
    } catch (error) {
      console.error("Error checking passkey status:", error);
      // Assume no passkey if error
      setHasPasskey(false);
      setShowPasskeyPrompt(true);
    }
  };

  const handleAddPasskey = async () => {
    setIsAddingPasskey(true);
    try {
      // Show info toast
      const infoToast = document.createElement("div");
      infoToast.className = "fixed top-4 right-4 z-50 p-4 bg-blue-500 text-white rounded-lg shadow-lg animate-fadeIn flex items-center space-x-2";
      infoToast.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>Please follow the browser prompt...</span>`;
      document.body.appendChild(infoToast);

      // Step 1: Get registration challenge
      const challengeResponse = await axios.post(
        `${config.apiUrl}/register-challenge`,
        { userId }
      );
      const { options } = challengeResponse.data;

      // Remove info toast before showing browser prompt
      setTimeout(() => infoToast.remove(), 2000);

      // Step 2: Start registration with browser
      const registrationResult = await startRegistration({ ...options });

      // Step 3: Verify registration
      const verificationResponse = await axios.post(
        `${config.apiUrl}/register-verify`,
        {
          userId,
          credential: registrationResult,
        }
      );

      if (verificationResponse.data.data.verified) {
        setHasPasskey(true);
        setShowPasskeyPrompt(false);
        setRetryCount(0); // Reset retry count on success
        
        // Dispatch custom event to update header if needed
        window.dispatchEvent(new Event("authChange"));
        
        showSuccessToast("✓ Passkey added successfully! Your account is now more secure.");
      }
    } catch (error) {
      console.error("Error adding passkey:", error);
      setRetryCount(prev => prev + 1); // Increment retry count
      
      let errorMessage = "Failed to add passkey. Please try again.";
      
      if (error.name === "NotAllowedError") {
        errorMessage = "⚠️ Passkey setup was cancelled or timed out. Click the button again and follow the browser prompt to continue.";
      } else if (error.name === "InvalidStateError") {
        errorMessage = "⚠️ A passkey already exists for this device. Try using a different device or browser.";
      } else if (error.name === "NotSupportedError") {
        errorMessage = "❌ Your browser or device doesn't support passkeys. Try using Chrome, Edge, or Safari.";
      } else if (error.name === "AbortError") {
        errorMessage = "⚠️ The operation was cancelled. Please try again.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      // Add retry hint after multiple attempts
      if (retryCount >= 2) {
        errorMessage += " <br/><small>💡 Having trouble? Try: 1) Ensure your device has biometrics enabled 2) Use a different browser 3) Try Windows Hello or Touch ID</small>";
      }
      
      showErrorToast(errorMessage);
    } finally {
      setIsAddingPasskey(false);
    }
  };

  const handleUseMobileDevice = () => {
    // Generate QR code URL with the current page URL and userId
    const currentUrl = window.location.origin;
    const setupUrl = `${currentUrl}/passkey-setup?userId=${userId}&mode=mobile`;
    
    // Create QR code URL using a QR code API
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(setupUrl)}`;
    
    setQrCodeUrl(qrUrl);
    setShowQRModal(true);
  };

  const handleRemovePasskey = async () => {
    setIsRemovingPasskey(true);
    try {
      const response = await axios.delete(
        `${config.apiUrl}/remove-passkey/${userId}`
      );

      if (response.data.success) {
        setHasPasskey(false);
        setShowRemoveConfirm(false);
        setShowPasskeyPrompt(true);
        
        // Dispatch custom event to update header if needed
        window.dispatchEvent(new Event("authChange"));
        
        showSuccessToast("✓ Passkey removed successfully. You can add a new one anytime.");
      }
    } catch (error) {
      console.error("Error removing passkey:", error);
      let errorMessage = "Failed to remove passkey. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      showErrorToast(errorMessage);
    } finally {
      setIsRemovingPasskey(false);
    }
  };

  const showSuccessToast = (message) => {
    const toast = document.createElement("div");
    toast.className = "fixed top-4 right-4 z-50 p-4 bg-green-500 text-white rounded-lg shadow-lg animate-fadeIn flex items-center space-x-2";
    toast.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
  };

  const showErrorToast = (message) => {
    const toast = document.createElement("div");
    toast.className = "fixed top-4 right-4 z-50 p-4 max-w-md bg-red-500 text-white rounded-lg shadow-lg animate-fadeIn";
    toast.innerHTML = `
      <div class="flex items-start space-x-3">
        <svg class="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div class="flex-1">
          <p class="text-sm font-medium">${message}</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0 text-white hover:text-gray-200">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 8000);
  };

  return (
    <div className="min-h-screen px-4 py-12 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Passkey Prompt Banner */}
        {showPasskeyPrompt && !hasPasskey && (
          <div className="p-6 mb-8 border shadow-xl rounded-xl bg-gradient-to-r from-yellow-900/50 to-orange-900/50 border-yellow-700 backdrop-blur-sm animate-fadeIn">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-yellow-600 rounded-lg">
                  <FaExclamationTriangle className="text-3xl text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-2 text-2xl font-bold text-white">Enhance Your Security</h3>
                  <p className="mb-4 text-gray-200">
                    Add a passkey to enable passwordless biometric authentication. It&apos;s more secure and convenient!
                  </p>
                  
                  {/* Instructions Box */}
                  <div className="p-3 mb-4 border rounded-lg bg-blue-900/30 border-blue-700">
                    <p className="text-sm font-medium text-blue-200">📱 What to expect:</p>
                    <p className="text-xs text-blue-300 mt-1">
                      When you click &quot;Add Passkey Now&quot;, your browser will prompt you to use your fingerprint, face recognition, or device PIN. Follow the prompt to complete setup.
                    </p>
                  </div>

                  <ul className="mb-4 space-y-2 text-gray-200">
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-400" />
                      No more passwords to remember
                    </li>
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-400" />
                      Login with fingerprint or face recognition
                    </li>
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-400" />
                      Protected against phishing attacks
                    </li>
                  </ul>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleAddPasskey}
                      disabled={isAddingPasskey}
                      className="flex items-center px-6 py-3 space-x-2 font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      {isAddingPasskey ? (
                        <>
                          <svg className="w-5 h-5 mr-2 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Setting up...</span>
                        </>
                      ) : (
                        <>
                          <FaFingerprint />
                          <span>Add Passkey Now</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleUseMobileDevice}
                      className="flex items-center px-6 py-3 space-x-2 font-semibold text-indigo-300 transition-all duration-300 transform border-2 border-indigo-600 rounded-lg hover:bg-indigo-900/50 hover:scale-105"
                    >
                      <FaMobileAlt />
                      <span>Use Mobile Device</span>
                      <FaQrcode />
                    </button>
                    <button
                      onClick={() => setShowPasskeyPrompt(false)}
                      className="px-6 py-3 font-semibold text-gray-300 transition-all duration-300 bg-transparent border border-gray-600 rounded-lg hover:bg-slate-800 hover:text-white"
                    >
                      Maybe Later
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Section */}
        <div className="mb-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="p-6 bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/50">
                <FaUserCircle className="text-6xl text-white" />
              </div>
              <div className="absolute bottom-0 right-0 p-2 bg-green-500 border-4 rounded-full border-slate-900">
                <MdVerified className="text-2xl text-white" />
              </div>
            </div>
          </div>
          
          <h1 className="mb-4 text-4xl font-bold text-white sm:text-5xl">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{username}</span>!
          </h1>
          
          <p className="text-xl text-gray-300">
            Your account is secured with passwordless authentication
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 mb-12 md:grid-cols-3">
          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-600 rounded-lg">
                <FaCheckCircle className="text-3xl text-white" />
              </div>
              <span className="px-3 py-1 text-sm font-semibold text-green-400 bg-green-900/50 rounded-full">
                Active
              </span>
            </div>
            <h3 className="mb-2 text-2xl font-bold text-white">Account Status</h3>
            <p className="text-gray-400">Your account is active and verified</p>
          </div>

          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-indigo-600 rounded-lg">
                <FaShieldAlt className="text-3xl text-white" />
              </div>
              <span className="px-3 py-1 text-sm font-semibold text-indigo-400 bg-indigo-900/50 rounded-full">
                Enabled
              </span>
            </div>
            <h3 className="mb-2 text-2xl font-bold text-white">Security Level</h3>
            <p className="text-gray-400">Maximum security protection</p>
          </div>

          <div className="p-6 transition-all duration-300 transform border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${hasPasskey ? 'bg-purple-600' : 'bg-gray-600'}`}>
                <FaFingerprint className="text-3xl text-white" />
              </div>
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                hasPasskey 
                  ? 'text-purple-400 bg-purple-900/50'
                  : 'text-gray-400 bg-gray-900/50'
              }`}>
                {hasPasskey === null ? 'Checking...' : hasPasskey ? 'Configured' : 'Not Set'}
              </span>
            </div>
            <h3 className="mb-2 text-2xl font-bold text-white">Passkeys</h3>
            <p className="text-gray-400">
              {hasPasskey === null 
                ? 'Checking passkey status...'
                : hasPasskey 
                  ? 'Biometric authentication enabled'
                  : 'Set up passkey for better security'}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Account Information */}
          <div className="p-8 border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <h2 className="flex items-center mb-6 text-2xl font-bold text-white">
              <FaUserCircle className="mr-3 text-indigo-400" />
              Account Information
            </h2>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <p className="mb-1 text-sm text-gray-400">Username</p>
                <p className="text-lg font-semibold text-white">{username}</p>
              </div>
              <div className="p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <p className="mb-1 text-sm text-gray-400">User ID</p>
                <p className="font-mono text-sm text-white break-all">{userId}</p>
              </div>
              <div className="p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <p className="mb-1 text-sm text-gray-400">Authentication Method</p>
                <p className="text-lg font-semibold text-white">WebAuthn Passkey</p>
              </div>
            </div>
          </div>

          {/* Security Features */}
          <div className="p-8 border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <h2 className="flex items-center mb-6 text-2xl font-bold text-white">
              <MdSecurity className="mr-3 text-purple-400" />
              Security Features
            </h2>
            <div className="space-y-4">
              {/* Passkey Management */}
              {hasPasskey ? (
                <div className="p-4 border-2 border-green-700 rounded-lg bg-green-900/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start flex-1">
                      <FaFingerprint className="mt-1 mr-3 text-2xl text-green-400" />
                      <div className="flex-1">
                        <h3 className="mb-1 font-semibold text-white">Passkey Active</h3>
                        <p className="mb-3 text-sm text-gray-300">
                          Your passkey is configured and working properly
                        </p>
                        <button
                          onClick={() => setShowRemoveConfirm(true)}
                          className="flex items-center px-4 py-2 space-x-2 text-sm font-semibold text-white transition-all duration-300 bg-red-600 rounded-lg hover:bg-red-700"
                        >
                          <FaTrash />
                          <span>Remove Passkey</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 border-2 border-yellow-700 rounded-lg bg-yellow-900/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      <FaFingerprint className="mt-1 mr-3 text-2xl text-yellow-400" />
                      <div>
                        <h3 className="mb-1 font-semibold text-white">Setup Passkey Authentication</h3>
                        <p className="mb-2 text-sm text-gray-300">
                          Add biometric authentication for enhanced security
                        </p>
                        <p className="mb-3 text-xs text-yellow-200 bg-yellow-900/50 p-2 rounded border border-yellow-800">
                          💡 Tip: Make sure you&apos;re on a secure device and ready to use your fingerprint, face ID, or device PIN when prompted.
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={handleAddPasskey}
                            disabled={isAddingPasskey}
                            className="flex items-center px-4 py-2 space-x-2 text-sm font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isAddingPasskey ? (
                              <>
                                <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Setting up...</span>
                              </>
                            ) : (
                              <>
                                <FaPlus />
                                <span>Add Passkey</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={handleUseMobileDevice}
                            className="flex items-center px-4 py-2 space-x-2 text-sm font-semibold text-indigo-300 transition-all duration-300 border border-indigo-600 rounded-lg hover:bg-indigo-900/50"
                          >
                            <FaMobileAlt />
                            <span>Use Mobile</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex items-start p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <FaCheckCircle className="mt-1 mr-3 text-xl text-green-400" />
                <div>
                  <h3 className="mb-1 font-semibold text-white">Passwordless Login</h3>
                  <p className="text-sm text-gray-400">No passwords to remember or manage</p>
                </div>
              </div>
              <div className="flex items-start p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <FaCheckCircle className={`mt-1 mr-3 text-xl ${hasPasskey ? 'text-green-400' : 'text-gray-500'}`} />
                <div>
                  <h3 className="mb-1 font-semibold text-white">Biometric Authentication</h3>
                  <p className="text-sm text-gray-400">
                    {hasPasskey ? 'Fingerprint or face recognition enabled' : 'Setup passkey to enable'}
                  </p>
                </div>
              </div>
              <div className="flex items-start p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <FaCheckCircle className="mt-1 mr-3 text-xl text-green-400" />
                <div>
                  <h3 className="mb-1 font-semibold text-white">End-to-End Encryption</h3>
                  <p className="text-sm text-gray-400">Your data is fully encrypted and secure</p>
                </div>
              </div>
              <div className="flex items-start p-4 border rounded-lg bg-slate-900/50 border-slate-600">
                <FaCheckCircle className="mt-1 mr-3 text-xl text-green-400" />
                <div>
                  <h3 className="mb-1 font-semibold text-white">Phishing Protection</h3>
                  <p className="text-sm text-gray-400">Protected against phishing attacks</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Factor Authentication Settings */}
        <div className="relative mt-6 mb-8 z-20">
          <TwoFactorAuthSettings userId={userId} />
        </div>

        {/* Activity Section */}
        <div className="relative p-8 mt-6 mb-8 border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm z-10">
          <h2 className="mb-6 text-2xl font-bold text-white">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-900/50 border-slate-600">
              <div className="flex items-center">
                <div className="p-2 mr-4 bg-green-600 rounded-full">
                  <FaCheckCircle className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-white">Successful Login</p>
                  <p className="text-sm text-gray-400">Authenticated with passkey</p>
                </div>
              </div>
              <span className="text-sm text-gray-400">Just now</span>
            </div>
          </div>
        </div>
      </div>

      {/* Remove Passkey Confirmation Modal */}
      {showRemoveConfirm && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-50 transition-opacity bg-black/70 backdrop-blur-sm animate-fadeIn"
            onClick={() => setShowRemoveConfirm(false)}
          ></div>
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="relative w-full max-w-md transition-all transform scale-100 animate-scaleIn">
              <div className="p-8 border shadow-2xl rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
                {/* Icon */}
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-900/30 rounded-full">
                  <FaTrash className="text-3xl text-red-400" />
                </div>
                
                {/* Title */}
                <h2 className="mb-4 text-2xl font-bold text-center text-white">
                  Remove Passkey?
                </h2>
                
                {/* Description */}
                <p className="mb-6 text-center text-gray-400">
                  Are you sure you want to remove your passkey? You&apos;ll need to use password login or add a new passkey to continue using biometric authentication.
                </p>
                
                {/* Warning */}
                <div className="p-3 mb-6 border border-yellow-700 rounded-lg bg-yellow-900/30">
                  <p className="text-sm text-yellow-200">
                    ⚠️ This action cannot be undone. You can add a new passkey anytime after removal.
                  </p>
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={handleRemovePasskey}
                    disabled={isRemovingPasskey}
                    className="flex items-center justify-center flex-1 px-6 py-3 space-x-2 text-sm font-semibold text-white transition-all duration-300 bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRemovingPasskey ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Removing...</span>
                      </>
                    ) : (
                      <>
                        <FaTrash />
                        <span>Yes, Remove</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowRemoveConfirm(false)}
                    disabled={isRemovingPasskey}
                    className="flex-1 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-50 transition-opacity bg-black/70 backdrop-blur-sm animate-fadeIn"
            onClick={() => setShowQRModal(false)}
          ></div>
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="relative w-full max-w-lg my-8 transition-all transform scale-100 animate-scaleIn">
              <div className="p-8 border shadow-2xl rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
                {/* Close Button */}
                <button
                  onClick={() => setShowQRModal(false)}
                  className="absolute p-2 text-gray-400 transition-all duration-300 rounded-full top-4 right-4 hover:bg-slate-700 hover:text-white z-10"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>

                {/* Icon */}
                <div className="flex justify-center mb-6">
                  <div className="p-6 bg-indigo-600 rounded-full shadow-lg animate-pulse shadow-indigo-500/50">
                    <FaQrcode className="text-6xl text-white" />
                  </div>
                </div>

                {/* Title */}
                <h2 className="mb-3 text-2xl font-bold text-center text-white">
                  Setup on Mobile Device
                </h2>
                
                <p className="mb-6 text-center text-gray-400">
                  Scan this QR code with your mobile device to complete passkey setup
                </p>

                {/* QR Code */}
                <div className="flex justify-center p-6 mb-6 border rounded-lg bg-white border-slate-600">
                  <img 
                    src={qrCodeUrl} 
                    alt="QR Code for passkey setup" 
                    className="w-64 h-64 max-w-full"
                  />
                </div>

                {/* Instructions */}
                <div className="p-4 mb-6 space-y-3 border rounded-lg bg-slate-900/50 border-slate-600">
                  <div className="flex items-start space-x-3">
                    <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 text-sm font-bold text-white bg-indigo-600 rounded-full">
                      1
                    </div>
                    <span className="text-sm text-gray-300">Open the camera app on your mobile device</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 text-sm font-bold text-white bg-indigo-600 rounded-full">
                      2
                    </div>
                    <span className="text-sm text-gray-300">Point it at this QR code to scan</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 text-sm font-bold text-white bg-indigo-600 rounded-full">
                      3
                    </div>
                    <span className="text-sm text-gray-300">Follow the prompts on your mobile device to complete setup</span>
                  </div>
                </div>

                {/* Alternative Method */}
                <div className="p-4 mb-6 border rounded-lg bg-blue-900/30 border-blue-700">
                  <p className="mb-2 text-sm font-medium text-blue-200">📱 Alternative Method:</p>
                  <p className="mb-2 text-xs text-blue-300">
                    If QR scanning doesn&apos;t work, open this URL on your mobile browser:
                  </p>
                  <div className="p-2 overflow-x-auto text-xs rounded bg-slate-900 text-gray-300 font-mono break-all">
                    {window.location.origin}/passkey-setup?userId={userId}&mode=mobile
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setShowQRModal(false)}
                  className="w-full px-6 py-3 font-semibold text-white transition-all duration-300 transform bg-slate-700 rounded-lg hover:bg-slate-600 hover:scale-105"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
