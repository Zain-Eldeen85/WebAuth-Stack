import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { FaTimes, FaShieldAlt } from "react-icons/fa";
import axios from "axios";
import config from "../config";

const OTPModal = ({ userId, method, onSuccess, onCancel }) => {
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [showBackupCodeInput, setShowBackupCodeInput] = useState(false);

  useEffect(() => {
    // Send OTP automatically on mount (skip for authenticator)
    if (method !== "authenticator") {
      sendOTPCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Countdown timer
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Enable resend after 60 seconds
    if (timeLeft === 540) {
      setCanResend(true);
    }

    return () => clearInterval(timer);
  }, [timeLeft]);

  const sendOTPCode = async () => {
    setIsResending(true);
    try {
      await axios.post(`${config.apiUrl}/../2fa/login/send-code`, { userId });
      setTimeLeft(600); // Reset timer
      setCanResend(false);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send code");
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async () => {
    if (!code || (showBackupCodeInput ? code.length !== 9 : code.length !== 6)) {
      setError(showBackupCodeInput ? "Please enter a valid backup code" : "Please enter a valid 6-digit code");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/login/verify-code`, {
        userId,
        code: showBackupCodeInput ? code : code,
      });

      if (response.data.success) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid verification code");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    await sendOTPCode();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCodeChange = (value) => {
    if (showBackupCodeInput) {
      // Backup code format: XXXX-XXXX
      const cleaned = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      if (cleaned.length <= 8) {
        const formatted = cleaned.length > 4 
          ? `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`
          : cleaned;
        setCode(formatted);
      }
    } else {
      // OTP code: 6 digits
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length <= 6) {
        setCode(cleaned);
      }
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"></div>

      {/* Modal */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 border rounded-2xl bg-slate-800 border-slate-700">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="p-3 mr-3 bg-indigo-600 rounded-full">
                <FaShieldAlt className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Two-Factor Authentication</h2>
            </div>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Description */}
          <p className="mb-4 text-gray-300">
            {showBackupCodeInput 
              ? "Enter one of your backup codes:"
              : method === "authenticator"
                ? "Enter the 6-digit code from your authenticator app:"
                : `Enter the 6-digit code sent to your ${method}:`
            }
          </p>

          {/* Timer - Only show for email/SMS */}
          {!showBackupCodeInput && method !== "authenticator" && timeLeft > 0 && (
            <div className="p-3 mb-4 border rounded-lg bg-blue-900/30 border-blue-700">
              <p className="text-sm text-center text-blue-200">
                Code expires in: <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
              </p>
            </div>
          )}

          {/* Code Input */}
          <input
            type="text"
            placeholder={showBackupCodeInput ? "XXXX-XXXX" : "000000"}
            maxLength={showBackupCodeInput ? 9 : 6}
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleVerify()}
            className="w-full px-4 py-3 mb-4 text-xl font-mono text-center text-white border rounded-lg bg-slate-900 border-slate-600 focus:border-indigo-600 focus:outline-none"
            autoFocus
          />

          {/* Error Message */}
          {error && (
            <div className="p-3 mb-4 border border-red-700 rounded-lg bg-red-900/30">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {/* Toggle between OTP and Backup Code */}
          {!showBackupCodeInput ? (
            <button
              onClick={() => {
                setShowBackupCodeInput(true);
                setCode("");
                setError("");
              }}
              className="w-full mb-4 text-sm text-indigo-300 hover:text-indigo-200"
            >
              Use backup code instead
            </button>
          ) : (
            <button
              onClick={() => {
                setShowBackupCodeInput(false);
                setCode("");
                setError("");
              }}
              className="w-full mb-4 text-sm text-indigo-300 hover:text-indigo-200"
            >
              Use verification code instead
            </button>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 mb-4">
            <button
              onClick={onCancel}
              className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={handleVerify}
              disabled={isVerifying || !code || (showBackupCodeInput ? code.length !== 9 : code.length !== 6)}
              className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </button>
          </div>

          {/* Resend Button */}
          {!showBackupCodeInput && (
            <button
              onClick={handleResend}
              disabled={!canResend || isResending}
              className="w-full px-6 py-3 text-sm font-semibold text-indigo-300 transition-all duration-300 border border-indigo-600 rounded-lg hover:bg-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isResending ? "Sending..." : canResend ? "Resend Code" : "Wait 60 seconds to resend"}
            </button>
          )}
        </div>
      </div>
    </>
  );
};

OTPModal.propTypes = {
  userId: PropTypes.string.isRequired,
  method: PropTypes.string.isRequired,
  onSuccess: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default OTPModal;
