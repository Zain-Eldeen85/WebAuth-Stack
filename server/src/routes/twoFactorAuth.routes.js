import { Router } from "express";
import {
  get2FAStatus,
  request2FASetup,
  enable2FA,
  request2FADisable,
  disable2FA,
  send2FACode,
  verify2FACode,
  regenerateBackupCodes,
} from "../controller/TwoFactorAuth.controller.js";

const router = Router();

// Get 2FA status
router.route("/status/:userId").get(get2FAStatus);

// Enable 2FA flow
router.route("/setup/request").post(request2FASetup);
router.route("/setup/verify").post(enable2FA);

// Disable 2FA flow
router.route("/disable/request").post(request2FADisable);
router.route("/disable/verify").post(disable2FA);

// Login 2FA flow
router.route("/login/send-code").post(send2FACode);
router.route("/login/verify-code").post(verify2FACode);

// Backup codes
router.route("/backup-codes/regenerate/:userId").post(regenerateBackupCodes);

export default router;
