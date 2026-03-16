const crypto = require("crypto");

// In-memory OTP store (keyed by userAddress)
// In production you'd use Redis, but this is fine for prototype
const otpStore = new Map();

const OTP_EXPIRY_MS  = 5 * 60 * 1000;   // 5 minutes — matches paper
const OTP_LENGTH     = 6;

/**
 * Generate a secure numeric OTP
 */
function generateOTP() {
  const max = Math.pow(10, OTP_LENGTH);
  const otp = crypto.randomInt(0, max);
  return String(otp).padStart(OTP_LENGTH, "0");
}

/**
 * Store OTP and return it (delivery is handled separately)
 */
function createOTP(userAddress) {
  const otp       = generateOTP();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;

  otpStore.set(userAddress.toLowerCase(), {
    otp,
    expiresAt,
    createdAt: Date.now(),
    used: false,
  });

  return { otp, expiresAt };
}

/**
 * Verify OTP (off-chain pre-check before hitting blockchain)
 */
function verifyOTP(userAddress, submittedOTP) {
  const record = otpStore.get(userAddress.toLowerCase());

  if (!record)                        return { valid: false, reason: "OTP_NOT_FOUND" };
  if (record.used)                    return { valid: false, reason: "OTP_ALREADY_USED" };
  if (Date.now() > record.expiresAt)  return { valid: false, reason: "OTP_EXPIRED" };
  if (record.otp !== submittedOTP)    return { valid: false, reason: "OTP_MISMATCH" };

  return { valid: true };
}

/**
 * Mark OTP as used after successful auth
 */
function consumeOTP(userAddress) {
  const record = otpStore.get(userAddress.toLowerCase());
  if (record) {
    record.used = true;
    otpStore.set(userAddress.toLowerCase(), record);
  }
}

/**
 * Deliver OTP — currently logs to console.
 * Swap deliverOTP() body for nodemailer/SMS when ready.
 */
async function deliverOTP(userAddress, otp, contact) {
  const mode = process.env.OTP_DELIVERY || "console";

  if (mode === "console") {
    console.log("\n┌─────────────────────────────────────┐");
    console.log(`│  OTP for ${userAddress.slice(0, 10)}...`);
    console.log(`│  Code   : ${otp}`);
    console.log(`│  Expires: ${new Date(Date.now() + OTP_EXPIRY_MS).toLocaleTimeString()}`);
    console.log("└─────────────────────────────────────┘\n");
    return { delivered: true, method: "console" };
  }

  return { delivered: false, method: "none" };
}

/**
 * Get remaining TTL for an OTP in seconds
 */
function getOTPTTL(userAddress) {
  const record = otpStore.get(userAddress.toLowerCase());
  if (!record || record.used) return 0;
  const remaining = Math.max(0, record.expiresAt - Date.now());
  return Math.floor(remaining / 1000);
}

module.exports = { createOTP, verifyOTP, consumeOTP, deliverOTP, getOTPTTL };