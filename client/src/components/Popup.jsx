import { useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import { MdOutlineKey, MdClose } from "react-icons/md";
import { FaFingerprint, FaCheckCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { startRegistration } from "@simplewebauthn/browser";
import config from "../config";

const Popup = ({ setPopup, id }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const generatePasskey = async () => {
    setIsLoading(true);
    const url = config.apiUrl;
    try {
      const response = await axios.post(`${url}/register-challenge`, {
        userId: id,
      });
      const { options } = response.data;
      const authenticationResult = await startRegistration({ ...options });
      const verificationResponse = await axios.post(`${url}/register-verify`, {
        userId: id,
        credential: authenticationResult,
      });
      if (verificationResponse.data.data.verified) {
        // Show success animation
        const successDiv = document.createElement("div");
        successDiv.className = "fixed top-4 right-4 z-50 p-4 bg-green-500 text-white rounded-lg shadow-lg flex items-center space-x-2";
        successDiv.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>Registration successful!</span>';
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
          setPopup(false);
          navigate("/login");
        }, 1500);
      } else {
        alert("Registration verification failed");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error during registration:", error);
      alert(error.response?.data?.message || "An error occurred during registration");
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    navigate("/login");
    setPopup(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 transition-opacity bg-black/60 backdrop-blur-sm animate-fadeIn"
        onClick={closePopup}
      ></div>
      
      {/* Popup Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md transition-all transform scale-100 animate-scaleIn">
          <div className="p-8 border shadow-2xl rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
            {/* Close Button */}
            <button
              onClick={closePopup}
              className="absolute p-2 text-gray-400 transition-all duration-300 rounded-full top-4 right-4 hover:bg-slate-700 hover:text-white"
              disabled={isLoading}
            >
              <MdClose className="text-2xl" />
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="p-6 bg-indigo-600 rounded-full shadow-lg animate-pulse shadow-indigo-500/50">
                  <MdOutlineKey className="text-6xl text-white" />
                </div>
                <div className="absolute bottom-0 right-0 p-2 bg-purple-600 border-4 rounded-full border-slate-800">
                  <FaFingerprint className="text-2xl text-white" />
                </div>
              </div>
            </div>

            {/* Title */}
            <h2 className="mb-3 text-2xl font-bold text-center text-white">
              Create Your Passkey
            </h2>
            
            <p className="mb-6 text-center text-gray-400">
              Enable passwordless authentication for secure and convenient access to your account
            </p>

            {/* Features */}
            <div className="p-4 mb-6 space-y-3 border rounded-lg bg-slate-900/50 border-slate-600">
              <div className="flex items-center space-x-3">
                <FaCheckCircle className="text-green-500" />
                <span className="text-sm text-gray-300">No passwords to remember</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaCheckCircle className="text-green-500" />
                <span className="text-sm text-gray-300">Biometric authentication</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaCheckCircle className="text-green-500" />
                <span className="text-sm text-gray-300">Enhanced security protection</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={generatePasskey}
                type="button"
                disabled={isLoading}
                className="flex items-center justify-center flex-1 px-6 py-3 space-x-2 font-semibold text-white transition-all duration-300 transform bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-lg hover:from-green-700 hover:to-green-800 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isLoading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FaFingerprint className="text-xl" />
                    <span>Yes, Create</span>
                  </>
                )}
              </button>

              <button
                onClick={closePopup}
                type="button"
                disabled={isLoading}
                className="flex items-center justify-center flex-1 px-6 py-3 font-semibold text-gray-300 transition-all duration-300 transform border rounded-lg border-slate-600 bg-slate-800/50 hover:bg-slate-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Skip for Now
              </button>
            </div>

            {/* Footer Note */}
            <p className="mt-4 text-xs text-center text-gray-500">
              You can always add a passkey later from your account settings
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

Popup.propTypes = {
  setPopup: PropTypes.func.isRequired,
  id: PropTypes.string.isRequired,
};

export default Popup;
