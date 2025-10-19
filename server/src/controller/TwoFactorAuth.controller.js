import { User, OTP } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import {
  generateOTP,
  generateBackupCodes,
  sendOTPEmail,
  sendOTPSMS,
  isOTPValid,
  generateTOTPSecret,
  verifyTOTP,
} from "../utils/twoFactorAuth.js";

/**
 * Get 2FA status for a user
 */
const get2FAStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select("twoFactorAuth email");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json(
    new ApiResponse(200, "2FA status retrieved successfully", {
      enabled: user.twoFactorAuth?.enabled || false,
      method: user.twoFactorAuth?.method || "email",
      hasPhoneNumber: !!user.twoFactorAuth?.phoneNumber,
      backupCodesCount: user.twoFactorAuth?.backupCodes?.filter(c => !c.used).length || 0,
    })
  );
});

/**
 * Request OTP to enable 2FA
 */
const request2FASetup = asyncHandler(async (req, res) => {
  const { userId, method, phoneNumber } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Validate phone number if SMS method is selected
  if (method === "sms" && !phoneNumber) {
    throw new ApiError(400, "Phone number is required for SMS 2FA");
  }

  // Handle authenticator method
  if (method === "authenticator") {
    const { secret, qrCode } = await generateTOTPSecret(user.email);
    
    // Store secret temporarily (will be saved permanently when verified)
    await OTP.create({
      userId: user._id,
      code: secret, // Store TOTP secret in code field
      purpose: "enable_2fa",
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes for setup
    });

    return res.status(200).json(
      new ApiResponse(200, "Scan QR code with your authenticator app", {
        method,
        qrCode,
        secret,
      })
    );
  }

  // Generate OTP for email/SMS
  const code = generateOTP();

  // Save OTP to database
  await OTP.create({
    userId: user._id,
    code,
    purpose: "enable_2fa",
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
  });

  // Send OTP based on method
  if (method === "email") {
    await sendOTPEmail(user.email, code);
  } else if (method === "sms") {
    await sendOTPSMS(phoneNumber, code);
  }

  res.status(200).json(
    new ApiResponse(200, `Verification code sent to your ${method}`, {
      method,
      sentTo: method === "email" ? user.email : phoneNumber,
    })
  );
});

/**
 * Verify OTP and enable 2FA
 */
const enable2FA = asyncHandler(async (req, res) => {
  const { userId, code, method, phoneNumber } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Find the OTP/TOTP record
  const otpRecord = await OTP.findOne({
    userId: user._id,
    purpose: "enable_2fa",
    verified: false,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new ApiError(400, "Setup not initiated or expired");
  }

  // Check if OTP is expired
  if (!isOTPValid(otpRecord.expiresAt)) {
    throw new ApiError(400, "Setup session has expired");
  }

  // Handle authenticator method
  if (method === "authenticator") {
    const totpSecret = otpRecord.code; // Secret was stored in code field
    
    // Verify TOTP code
    const isValid = verifyTOTP(code, totpSecret);
    if (!isValid) {
      throw new ApiError(400, "Invalid authenticator code");
    }
    
    // Mark OTP record as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Generate backup codes
    const backupCodes = generateBackupCodes(10);

    // Enable 2FA with TOTP secret
    user.twoFactorAuth = {
      enabled: true,
      method,
      secret: totpSecret, // Store TOTP secret
      backupCodes,
    };
    await user.save();

    return res.status(200).json(
      new ApiResponse(200, "Authenticator 2FA enabled successfully", {
        enabled: true,
        method,
        backupCodes: backupCodes.map(bc => bc.code),
      })
    );
  }

  // Handle email/SMS method
  if (otpRecord.code !== code) {
    throw new ApiError(400, "Invalid verification code");
  }

  // Mark OTP as verified
  otpRecord.verified = true;
  await otpRecord.save();

  // Generate backup codes
  const backupCodes = generateBackupCodes(10);

  // Enable 2FA
  user.twoFactorAuth = {
    enabled: true,
    method,
    phoneNumber: method === "sms" ? phoneNumber : undefined,
    backupCodes,
  };
  await user.save();

  res.status(200).json(
    new ApiResponse(200, "Two-factor authentication enabled successfully", {
      enabled: true,
      method,
      backupCodes: backupCodes.map(bc => bc.code), // Return codes only once
    })
  );
});

/**
 * Request OTP to disable 2FA
 */
const request2FADisable = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!user.twoFactorAuth?.enabled) {
    throw new ApiError(400, "Two-factor authentication is not enabled");
  }

  // Generate OTP
  const code = generateOTP();

  // Save OTP to database
  await OTP.create({
    userId: user._id,
    code,
    purpose: "disable_2fa",
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
  });

  // Send OTP based on user's 2FA method
  if (user.twoFactorAuth.method === "email") {
    await sendOTPEmail(user.email, code);
  } else if (user.twoFactorAuth.method === "sms") {
    await sendOTPSMS(user.twoFactorAuth.phoneNumber, code);
  }

  res.status(200).json(
    new ApiResponse(200, `Verification code sent to your ${user.twoFactorAuth.method}`, {
      method: user.twoFactorAuth.method,
    })
  );
});

/**
 * Verify OTP and disable 2FA
 */
const disable2FA = asyncHandler(async (req, res) => {
  const { userId, code } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Find the OTP
  const otpRecord = await OTP.findOne({
    userId: user._id,
    code,
    purpose: "disable_2fa",
    verified: false,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new ApiError(400, "Invalid or expired verification code");
  }

  // Check if OTP is expired
  if (!isOTPValid(otpRecord.expiresAt)) {
    throw new ApiError(400, "Verification code has expired");
  }

  // Mark OTP as verified
  otpRecord.verified = true;
  await otpRecord.save();

  // Disable 2FA
  user.twoFactorAuth = {
    enabled: false,
    method: "email",
  };
  await user.save();

  res.status(200).json(
    new ApiResponse(200, "Two-factor authentication disabled successfully", {
      enabled: false,
    })
  );
});

/**
 * Send 2FA code during login
 */
const send2FACode = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!user.twoFactorAuth?.enabled) {
    throw new ApiError(400, "Two-factor authentication is not enabled");
  }

  // Skip sending code for authenticator method
  if (user.twoFactorAuth.method === "authenticator") {
    return res.status(200).json(
      new ApiResponse(200, "Enter code from your authenticator app", {
        method: user.twoFactorAuth.method,
        requires2FA: true,
      })
    );
  }

  // Generate OTP for email/SMS
  const code = generateOTP();

  // Save OTP to database
  await OTP.create({
    userId: user._id,
    code,
    purpose: "login",
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
  });

  // Send OTP based on user's 2FA method
  if (user.twoFactorAuth.method === "email") {
    await sendOTPEmail(user.email, code);
  } else if (user.twoFactorAuth.method === "sms") {
    await sendOTPSMS(user.twoFactorAuth.phoneNumber, code);
  }

  res.status(200).json(
    new ApiResponse(200, `Verification code sent to your ${user.twoFactorAuth.method}`, {
      method: user.twoFactorAuth.method,
      requires2FA: true,
    })
  );
});

/**
 * Verify 2FA code during login
 */
const verify2FACode = asyncHandler(async (req, res) => {
  const { userId, code } = req.body;

  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Check for backup code first
  if (user.twoFactorAuth?.backupCodes) {
    const backupCode = user.twoFactorAuth.backupCodes.find(
      bc => bc.code === code && !bc.used
    );

    if (backupCode) {
      // Mark backup code as used
      backupCode.used = true;
      await user.save();

      return res.status(200).json(
        new ApiResponse(200, "Backup code verified successfully", {
          verified: true,
          userId: user._id,
          username: user.username,
          usedBackupCode: true,
        })
      );
    }
  }

  // Handle authenticator method
  if (user.twoFactorAuth?.method === "authenticator") {
    const totpSecret = user.twoFactorAuth.secret;
    
    // Verify TOTP code
    const isValid = verifyTOTP(code, totpSecret);
    if (!isValid) {
      throw new ApiError(400, "Invalid authenticator code");
    }

    return res.status(200).json(
      new ApiResponse(200, "Authenticator verification successful", {
        verified: true,
        userId: user._id,
        username: user.username,
      })
    );
  }

  // Check regular OTP for email/SMS
  const otpRecord = await OTP.findOne({
    userId: user._id,
    code,
    purpose: "login",
    verified: false,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new ApiError(400, "Invalid or expired verification code");
  }

  // Check if OTP is expired
  if (!isOTPValid(otpRecord.expiresAt)) {
    throw new ApiError(400, "Verification code has expired");
  }

  // Mark OTP as verified
  otpRecord.verified = true;
  await otpRecord.save();

  res.status(200).json(
    new ApiResponse(200, "Two-factor authentication successful", {
      verified: true,
      userId: user._id,
      username: user.username,
    })
  );
});

/**
 * Regenerate backup codes
 */
const regenerateBackupCodes = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!user.twoFactorAuth?.enabled) {
    throw new ApiError(400, "Two-factor authentication is not enabled");
  }

  // Generate new backup codes
  const backupCodes = generateBackupCodes(10);
  user.twoFactorAuth.backupCodes = backupCodes;
  await user.save();

  res.status(200).json(
    new ApiResponse(200, "Backup codes regenerated successfully", {
      backupCodes: backupCodes.map(bc => bc.code),
    })
  );
});

export {
  get2FAStatus,
  request2FASetup,
  enable2FA,
  request2FADisable,
  disable2FA,
  send2FACode,
  verify2FACode,
  regenerateBackupCodes,
};
