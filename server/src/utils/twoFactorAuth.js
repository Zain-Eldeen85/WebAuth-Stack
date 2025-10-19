import crypto from "crypto";
import speakeasy from "speakeasy";
import qrcode from "qrcode";

/**
 * Generate a 6-digit OTP code
 */
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Generate TOTP secret for authenticator apps
 * @param {string} email - User email for QR code label
 * @returns {Object} Secret and QR code data URL
 */
export const generateTOTPSecret = async (email) => {
  const secret = speakeasy.generateSecret({
    name: `WebAuth (${email})`,
    issuer: "WebAuth",
    length: 32,
  });

  // Generate QR code
  const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

  return {
    secret: secret.base32,
    qrCode: qrCodeUrl,
    otpauthUrl: secret.otpauth_url,
  };
};

/**
 * Verify TOTP code
 * @param {string} token - 6-digit code from authenticator app
 * @param {string} secret - User's TOTP secret
 * @returns {boolean} True if valid
 */
export const verifyTOTP = (token, secret) => {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token,
    window: 2, // Allow 2 time steps before/after (60 seconds tolerance)
  });
};

/**
 * Generate backup codes for 2FA recovery
 * @param {number} count - Number of backup codes to generate
 * @returns {Array} Array of backup code objects
 */
export const generateBackupCodes = (count = 10) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString("hex").toUpperCase();
    codes.push({
      code: `${code.slice(0, 4)}-${code.slice(4, 8)}`,
      used: false,
    });
  }
  return codes;
};

/**
 * Hash a string using SHA-256
 * @param {string} text - Text to hash
 * @returns {string} Hashed text
 */
export const hashSecret = (text) => {
  return crypto.createHash("sha256").update(text).digest("hex");
};

/**
 * Verify if OTP is still valid
 * @param {Date} expiresAt - Expiration date
 * @returns {boolean} True if valid, false if expired
 */
export const isOTPValid = (expiresAt) => {
  return new Date() < new Date(expiresAt);
};

/**
 * Send OTP via email (mock implementation)
 * In production, integrate with email service like SendGrid, AWS SES, etc.
 * @param {string} email - Recipient email
 * @param {string} code - OTP code
 */
export const sendOTPEmail = async (email, code) => {
  console.log(`
    ═══════════════════════════════════════
    📧 EMAIL OTP VERIFICATION
    ═══════════════════════════════════════
    To: ${email}
    Code: ${code}
    Valid for: 10 minutes
    ═══════════════════════════════════════
    [DEVELOPMENT MODE - Check console]
  `);
  
  // TODO: In production, replace with actual email service
  // Example with SendGrid:
  // await sendgrid.send({
  //   to: email,
  //   from: 'noreply@yourdomain.com',
  //   subject: 'Your 2FA Verification Code',
  //   text: `Your verification code is: ${code}`,
  //   html: `<p>Your verification code is: <strong>${code}</strong></p>`
  // });
  
  return true;
};

/**
 * Send OTP via SMS (mock implementation)
 * In production, integrate with SMS service like Twilio, AWS SNS, etc.
 * @param {string} phoneNumber - Recipient phone number
 * @param {string} code - OTP code
 */
export const sendOTPSMS = async (phoneNumber, code) => {
  console.log(`
    ═══════════════════════════════════════
    📱 SMS OTP VERIFICATION
    ═══════════════════════════════════════
    To: ${phoneNumber}
    Code: ${code}
    Valid for: 10 minutes
    ═══════════════════════════════════════
    [DEVELOPMENT MODE - Check console]
  `);
  
  // TODO: In production, replace with actual SMS service
  // Example with Twilio:
  // await twilioClient.messages.create({
  //   body: `Your verification code is: ${code}`,
  //   from: process.env.TWILIO_PHONE_NUMBER,
  //   to: phoneNumber
  // });
  
  return true;
};
