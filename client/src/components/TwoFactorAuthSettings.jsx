import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { FaShieldAlt, FaTimes, FaCheck, FaEnvelope, FaSms, FaCopy, FaRedo, FaMobileAlt, FaQrcode } from "react-icons/fa";
import { MdSecurity } from "react-icons/md";
import axios from "axios";
import config from "../config";

const TwoFactorAuthSettings = ({ userId }) => {
  const [twoFAStatus, setTwoFAStatus] = useState({
    enabled: false,
    method: "email",
    hasPhoneNumber: false,
    backupCodesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  
  // Setup states
  const [setupMethod, setSetupMethod] = useState("email");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [setupStep, setSetupStep] = useState(1); // 1: method selection, 2: QR/OTP, 3: verification
  const [verificationCode, setVerificationCode] = useState("");
  const [backupCodes, setBackupCodes] = useState([]);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [totpSecret, setTotpSecret] = useState("");
  
  // Disable states
  const [disableCode, setDisableCode] = useState("");
  const [disableCodeSent, setDisableCodeSent] = useState(false);
  
  // Toast
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  useEffect(() => {
    fetchTwoFAStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const fetchTwoFAStatus = async () => {
    try {
      const response = await axios.get(`${config.apiUrl}/../2fa/status/${userId}`);
      if (response.data.success) {
        setTwoFAStatus(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching 2FA status:", error);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 4000);
  };

  const handleRequestSetup = async () => {
    if (setupMethod === "sms" && !phoneNumber) {
      showToast("Please enter your phone number", "error");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/setup/request`, {
        userId,
        method: setupMethod,
        phoneNumber: setupMethod === "sms" ? phoneNumber : undefined,
      });

      if (response.data.success) {
        showToast(response.data.message, "success");
        
        // If authenticator, show QR code
        if (setupMethod === "authenticator" && response.data.data) {
          setQrCodeUrl(response.data.data.qrCode);
          setTotpSecret(response.data.data.secret);
          setSetupStep(2); // Show QR code step
        } else {
          setSetupStep(3); // Skip to verification for email/SMS
        }
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to send verification code", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySetup = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      showToast("Please enter a valid 6-digit code", "error");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/setup/verify`, {
        userId,
        code: verificationCode,
        method: setupMethod,
        phoneNumber: setupMethod === "sms" ? phoneNumber : undefined,
      });

      if (response.data.success) {
        setBackupCodes(response.data.data.backupCodes);
        setShowBackupCodes(true);
        showToast("Two-factor authentication enabled!", "success");
        fetchTwoFAStatus();
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to verify code", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteSetup = () => {
    setShowSetupModal(false);
    setShowBackupCodes(false);
    setSetupStep(1);
    setVerificationCode("");
    setPhoneNumber("");
    setBackupCodes([]);
  };

  const handleRequestDisable = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/disable/request`, {
        userId,
      });

      if (response.data.success) {
        showToast(response.data.message, "success");
        setDisableCodeSent(true);
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to send verification code", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyDisable = async () => {
    if (!disableCode || disableCode.length !== 6) {
      showToast("Please enter a valid 6-digit code", "error");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/disable/verify`, {
        userId,
        code: disableCode,
      });

      if (response.data.success) {
        showToast("Two-factor authentication disabled", "success");
        setShowDisableModal(false);
        setDisableCode("");
        setDisableCodeSent(false);
        fetchTwoFAStatus();
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to verify code", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateBackupCodes = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${config.apiUrl}/../2fa/backup-codes/regenerate/${userId}`);

      if (response.data.success) {
        setBackupCodes(response.data.data.backupCodes);
        setShowBackupCodes(true);
        showToast("Backup codes regenerated successfully", "success");
        fetchTwoFAStatus();
      }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to regenerate codes", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Copied to clipboard!", "success");
  };

  return (
    <div className="p-8 border rounded-xl bg-slate-800/50 border-slate-700 backdrop-blur-sm">
      <h2 className="flex items-center mb-6 text-2xl font-bold text-white">
        <MdSecurity className="mr-3 text-purple-400" />
        Two-Factor Authentication
      </h2>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`mb-4 p-4 rounded-lg ${
          toast.type === "success" ? "bg-green-900/30 border border-green-700" : "bg-red-900/30 border border-red-700"
        }`}>
          <p className={toast.type === "success" ? "text-green-300" : "text-red-300"}>
            {toast.message}
          </p>
        </div>
      )}

      {/* 2FA Status Card */}
      <div className={`p-4 rounded-lg border-2 mb-6 ${
        twoFAStatus.enabled 
          ? "bg-green-900/30 border-green-700" 
          : "bg-yellow-900/30 border-yellow-700"
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-start">
            <FaShieldAlt className={`text-2xl mt-1 mr-3 ${
              twoFAStatus.enabled ? "text-green-400" : "text-yellow-400"
            }`} />
            <div>
              <h3 className="mb-1 font-semibold text-white">
                {twoFAStatus.enabled ? "2FA Enabled" : "2FA Not Enabled"}
              </h3>
              <p className="text-sm text-gray-300">
                {twoFAStatus.enabled 
                  ? `Protected with ${twoFAStatus.method} verification` 
                  : "Add an extra layer of security to your account"
                }
              </p>
              {twoFAStatus.enabled && (
                <p className="mt-2 text-xs text-gray-400">
                  Backup codes remaining: {twoFAStatus.backupCodesCount}/10
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {twoFAStatus.enabled ? (
              <>
                <button
                  onClick={handleRegenerateBackupCodes}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm font-semibold text-white transition-all duration-300 border border-indigo-600 rounded-lg hover:bg-indigo-900/50"
                >
                  <FaRedo className="inline mr-2" />
                  Regenerate Codes
                </button>
                <button
                  onClick={() => setShowDisableModal(true)}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm font-semibold text-white transition-all duration-300 bg-red-600 rounded-lg hover:bg-red-700"
                >
                  Disable 2FA
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowSetupModal(true)}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                Enable 2FA
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Setup Modal */}
      {showSetupModal && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm" onClick={() => !showBackupCodes && setShowSetupModal(false)}></div>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="w-full max-w-md p-8 border rounded-2xl bg-slate-800 border-slate-700">
              {!showBackupCodes ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Enable 2FA</h2>
                    <button onClick={() => setShowSetupModal(false)} className="text-gray-400 hover:text-white">
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  {setupStep === 1 ? (
                    <>
                      <p className="mb-6 text-gray-300">Choose your verification method:</p>
                      
                      <div className="mb-4 space-y-3">
                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          setupMethod === "email" ? "border-indigo-600 bg-indigo-900/30" : "border-slate-600"
                        }`}>
                          <input
                            type="radio"
                            name="method"
                            value="email"
                            checked={setupMethod === "email"}
                            onChange={(e) => setSetupMethod(e.target.value)}
                            className="mr-3"
                          />
                          <FaEnvelope className="mr-3 text-xl text-indigo-400" />
                          <div>
                            <p className="font-semibold text-white">Email</p>
                            <p className="text-sm text-gray-400">Receive codes via email</p>
                          </div>
                        </label>

                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          setupMethod === "sms" ? "border-indigo-600 bg-indigo-900/30" : "border-slate-600"
                        }`}>
                          <input
                            type="radio"
                            name="method"
                            value="sms"
                            checked={setupMethod === "sms"}
                            onChange={(e) => setSetupMethod(e.target.value)}
                            className="mr-3"
                          />
                          <FaSms className="mr-3 text-xl text-indigo-400" />
                          <div>
                            <p className="font-semibold text-white">SMS</p>
                            <p className="text-sm text-gray-400">Receive codes via text message</p>
                          </div>
                        </label>

                        <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          setupMethod === "authenticator" ? "border-indigo-600 bg-indigo-900/30" : "border-slate-600"
                        }`}>
                          <input
                            type="radio"
                            name="method"
                            value="authenticator"
                            checked={setupMethod === "authenticator"}
                            onChange={(e) => setSetupMethod(e.target.value)}
                            className="mr-3"
                          />
                          <FaMobileAlt className="mr-3 text-xl text-indigo-400" />
                          <div>
                            <p className="font-semibold text-white">Authenticator App</p>
                            <p className="text-sm text-gray-400">Use Google Authenticator, Authy, etc.</p>
                          </div>
                        </label>
                      </div>

                      {setupMethod === "sms" && (
                        <input
                          type="tel"
                          placeholder="Enter phone number (e.g., +1234567890)"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full px-4 py-3 mb-4 text-white border rounded-lg bg-slate-900 border-slate-600 focus:border-indigo-600 focus:outline-none"
                        />
                      )}

                      <button
                        onClick={handleRequestSetup}
                        disabled={isLoading}
                        className="w-full px-6 py-3 font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {isLoading ? "Sending..." : "Continue"}
                      </button>
                    </>
                  ) : setupStep === 2 ? (
                    <>
                      {/* QR Code Step for Authenticator */}
                      <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-indigo-900/30 rounded-full">
                        <FaQrcode className="text-3xl text-indigo-400" />
                      </div>
                      
                      <p className="mb-4 text-gray-300">
                        Scan this QR code with your authenticator app:
                      </p>

                      {/* QR Code */}
                      <div className="flex justify-center p-6 mb-4 border rounded-lg bg-white border-slate-600">
                        <img 
                          src={qrCodeUrl} 
                          alt="Authenticator QR Code" 
                          className="w-48 h-48"
                        />
                      </div>

                      {/* Manual Entry */}
                      <div className="p-3 mb-4 border rounded-lg bg-blue-900/30 border-blue-700">
                        <p className="mb-2 text-sm font-medium text-blue-200">📱 Can&apos;t scan?</p>
                        <p className="mb-2 text-xs text-blue-300">
                          Enter this code manually in your authenticator app:
                        </p>
                        <div className="flex items-center justify-between p-2 rounded bg-slate-900">
                          <code className="text-sm text-gray-300 font-mono break-all">{totpSecret}</code>
                          <button
                            onClick={() => copyToClipboard(totpSecret)}
                            className="p-2 ml-2 text-indigo-300 transition-all rounded hover:bg-slate-800"
                          >
                            <FaCopy />
                          </button>
                        </div>
                      </div>

                      {/* Supported Apps */}
                      <div className="p-3 mb-4 border rounded-lg bg-slate-900/50 border-slate-600">
                        <p className="mb-2 text-sm font-medium text-gray-300">Recommended Apps:</p>
                        <ul className="text-xs text-gray-400 list-disc list-inside">
                          <li>Google Authenticator</li>
                          <li>Microsoft Authenticator</li>
                          <li>Authy</li>
                          <li>1Password</li>
                        </ul>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setSetupStep(1)}
                          className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 rounded-lg bg-slate-700 hover:bg-slate-600"
                        >
                          Back
                        </button>
                        <button
                          onClick={() => setSetupStep(3)}
                          className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700"
                        >
                          Next
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mb-4 text-gray-300">
                        Enter the 6-digit code {setupMethod === "authenticator" ? "from your authenticator app" : `sent to your ${setupMethod}`}:
                      </p>

                      <input
                        type="text"
                        placeholder="000000"
                        maxLength="6"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                        className="w-full px-4 py-3 mb-4 text-xl font-mono text-center text-white border rounded-lg bg-slate-900 border-slate-600 focus:border-indigo-600 focus:outline-none"
                      />

                      <div className="flex gap-3">
                        <button
                          onClick={() => setSetupStep(setupMethod === "authenticator" ? 2 : 1)}
                          className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 rounded-lg bg-slate-700 hover:bg-slate-600"
                        >
                          Back
                        </button>
                        <button
                          onClick={handleVerifySetup}
                          disabled={isLoading || verificationCode.length !== 6}
                          className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {isLoading ? "Verifying..." : "Verify"}
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-900/30 rounded-full">
                    <FaCheck className="text-3xl text-green-400" />
                  </div>
                  
                  <h2 className="mb-4 text-2xl font-bold text-center text-white">2FA Enabled!</h2>
                  
                  <p className="mb-4 text-center text-gray-300">
                    Save these backup codes in a safe place. You can use them if you lose access to your {setupMethod}.
                  </p>

                  <div className="p-4 mb-4 border rounded-lg bg-slate-900 border-slate-600">
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {backupCodes.map((code, index) => (
                        <div key={index} className="p-2 font-mono text-sm text-center text-gray-300 border rounded border-slate-600">
                          {code}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => copyToClipboard(backupCodes.join("\n"))}
                      className="flex items-center justify-center w-full px-4 py-2 text-sm font-semibold text-indigo-300 transition-all duration-300 border border-indigo-600 rounded-lg hover:bg-indigo-900/50"
                    >
                      <FaCopy className="mr-2" />
                      Copy All Codes
                    </button>
                  </div>

                  <button
                    onClick={handleCompleteSetup}
                    className="w-full px-6 py-3 font-semibold text-white transition-all duration-300 bg-indigo-600 rounded-lg hover:bg-indigo-700"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Disable Modal */}
      {showDisableModal && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm" onClick={() => {
            setShowDisableModal(false);
            setDisableCode("");
            setDisableCodeSent(false);
          }}></div>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="w-full max-w-md p-8 border rounded-2xl bg-slate-800 border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Disable 2FA</h2>
                <button onClick={() => {
                  setShowDisableModal(false);
                  setDisableCode("");
                  setDisableCodeSent(false);
                }} className="text-gray-400 hover:text-white">
                  <FaTimes className="text-xl" />
                </button>
              </div>

              <p className="mb-4 text-gray-300">
                Are you sure you want to disable two-factor authentication? This will make your account less secure.
              </p>

              {!disableCodeSent ? (
                <button
                  onClick={handleRequestDisable}
                  disabled={isLoading}
                  className="w-full px-6 py-3 font-semibold text-white transition-all duration-300 bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {isLoading ? "Sending..." : "Send Verification Code"}
                </button>
              ) : (
                <>
                  <p className="mb-4 text-sm text-gray-400">
                    Enter the 6-digit code sent to your {twoFAStatus.method}:
                  </p>

                  <input
                    type="text"
                    placeholder="000000"
                    maxLength="6"
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ""))}
                    className="w-full px-4 py-3 mb-4 text-xl font-mono text-center text-white border rounded-lg bg-slate-900 border-slate-600 focus:border-indigo-600 focus:outline-none"
                  />

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setShowDisableModal(false);
                        setDisableCode("");
                        setDisableCodeSent(false);
                      }}
                      className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 rounded-lg bg-slate-700 hover:bg-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleVerifyDisable}
                      disabled={isLoading || disableCode.length !== 6}
                      className="flex-1 px-6 py-3 font-semibold text-white transition-all duration-300 bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      {isLoading ? "Disabling..." : "Disable 2FA"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

TwoFactorAuthSettings.propTypes = {
  userId: PropTypes.string.isRequired,
};

export default TwoFactorAuthSettings;
