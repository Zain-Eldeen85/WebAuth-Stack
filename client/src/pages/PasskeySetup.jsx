import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { FaFingerprint, FaMobileAlt, FaCheckCircle } from "react-icons/fa";
import axios from "axios";
import { startRegistration } from "@simplewebauthn/browser";
import config from "../config";

const PasskeySetup = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const userIdParam = searchParams.get("userId");
    const mode = searchParams.get("mode");
    
    if (!userIdParam) {
      setError("Invalid setup link. Missing user ID.");
      return;
    }
    
    setUserId(userIdParam);
    
    // If mobile mode, show instructions
    if (mode === "mobile") {
      // Ready to setup
    }
  }, [searchParams]);

  const handleSetupPasskey = async () => {
    if (!userId) {
      setError("User ID is missing. Please try again.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Step 1: Get registration challenge
      const challengeResponse = await axios.post(
        `${config.apiUrl}/register-challenge`,
        { userId }
      );
      const { options } = challengeResponse.data;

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
        setSetupComplete(true);
        
        // Store success and redirect after delay
        setTimeout(() => {
          navigate("/dashboard");
        }, 3000);
      } else {
        setError("Registration verification failed. Please try again.");
      }
    } catch (err) {
      console.error("Error setting up passkey:", err);
      
      let errorMessage = "Failed to setup passkey. Please try again.";
      
      if (err.name === "NotAllowedError") {
        errorMessage = "Passkey setup was cancelled or timed out.";
      } else if (err.name === "NotSupportedError") {
        errorMessage = "Your device doesn't support passkeys.";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (setupComplete) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4 py-16 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="w-full max-w-md">
          <div className="p-8 text-center border shadow-2xl rounded-2xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <div className="flex justify-center mb-6">
              <div className="p-6 bg-green-600 rounded-full shadow-lg animate-bounce shadow-green-500/50">
                <FaCheckCircle className="text-6xl text-white" />
              </div>
            </div>
            
            <h1 className="mb-4 text-3xl font-bold text-white">
              Setup Complete!
            </h1>
            
            <p className="mb-6 text-gray-300">
              Your passkey has been successfully added. You can now use biometric authentication to login.
            </p>

            <div className="p-4 mb-6 border rounded-lg bg-slate-900/50 border-slate-600">
              <p className="text-sm text-gray-400">
                Redirecting to dashboard...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-16 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="p-6 bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/50">
                <FaMobileAlt className="text-5xl text-white" />
              </div>
              <div className="absolute bottom-0 right-0 p-2 bg-purple-600 border-4 rounded-full border-slate-900">
                <FaFingerprint className="text-2xl text-white" />
              </div>
            </div>
          </div>
          
          <h1 className="mb-2 text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            Setup Your Passkey
          </h1>
          
          <p className="text-gray-400">
            Complete the setup on this device
          </p>
        </div>

        {/* Setup Card */}
        <div className="p-8 border shadow-2xl rounded-2xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          {error && (
            <div className="p-4 mb-6 border border-red-700 rounded-lg bg-red-900/30">
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          <div className="mb-6">
            <div className="p-4 border rounded-lg bg-blue-900/30 border-blue-700">
              <p className="mb-2 text-sm font-medium text-blue-200">📱 What happens next:</p>
              <ul className="space-y-2 text-xs text-blue-300">
                <li>• You&apos;ll be prompted to use your fingerprint, Face ID, or device PIN</li>
                <li>• The passkey will be saved securely on this device</li>
                <li>• You can use it to login without passwords</li>
              </ul>
            </div>
          </div>

          <button
            onClick={handleSetupPasskey}
            disabled={isLoading || !userId}
            className="flex items-center justify-center w-full px-6 py-4 space-x-2 font-semibold text-white transition-all duration-300 transform bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isLoading ? (
              <>
                <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Setting up...</span>
              </>
            ) : (
              <>
                <FaFingerprint className="text-2xl" />
                <span>Start Setup</span>
              </>
            )}
          </button>

          <p className="mt-4 text-xs text-center text-gray-500">
            Make sure you&apos;re ready to use your device&apos;s biometric authentication
          </p>
        </div>
      </div>
    </div>
  );
};

export default PasskeySetup;
