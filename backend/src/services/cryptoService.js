const crypto = require("crypto");
const ethers = require("ethers");

const ALGORITHM  = "aes-256-gcm";
const KEY_LENGTH = 32;   // 256 bits
const IV_LENGTH  = 16;
const TAG_LENGTH = 16;

// Derive a consistent 32-byte key from the env secret
function getKey() {
  return crypto
    .createHash("sha256")
    .update(process.env.AES_SECRET_KEY || "default-secret-key")
    .digest();
}

/**
 * AES-256-GCM encryption — matches paper Section III-A
 */
function encrypt(plaintext) {
  const key = getKey();
  const iv  = crypto.randomBytes(IV_LENGTH);

  const cipher     = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted  = Buffer.concat([
    cipher.update(String(plaintext), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  // Format: iv(hex):tag(hex):ciphertext(hex)
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * AES-256-GCM decryption
 */
function decrypt(encryptedStr) {
  const [ivHex, tagHex, ciphertextHex] = encryptedStr.split(":");
  if (!ivHex || !tagHex || !ciphertextHex) throw new Error("Invalid encrypted format");

  const key        = getKey();
  const iv         = Buffer.from(ivHex, "hex");
  const tag        = Buffer.from(tagHex, "hex");
  const ciphertext = Buffer.from(ciphertextHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

/**
 * SHA-256 hash → returns hex string
 */
function sha256(data) {
  return crypto.createHash("sha256").update(String(data)).digest("hex");
}

/**
 * Convert a hex string to bytes32 (for Solidity)
 */
function toBytes32(hexOrString) {
  // If it's already a 32-byte hex (64 chars + 0x)
  if (/^0x[0-9a-fA-F]{64}$/.test(hexOrString)) return hexOrString;
  // Hash the string to get a deterministic bytes32
  return ethers.keccak256(ethers.toUtf8Bytes(String(hexOrString)));
}

/**
 * Simulate biometric hash from a fingerprint template string
 * In real hardware: the fingerprint sensor (R305) outputs a template
 * which is hashed before leaving the device
 */
function hashBiometric(fingerprintTemplate) {
  return toBytes32(sha256(`biometric:${fingerprintTemplate}`));
}

/**
 * Hash a device ID consistently
 */
function hashDeviceId(deviceId) {
  return toBytes32(sha256(`device:${deviceId}`));
}

/**
 * Hash an OTP value for on-chain storage
 */
function hashOTP(otpValue) {
  return toBytes32(sha256(`otp:${otpValue}`));
}

/**
 * Verify an AES-encrypted payload from an IoT device
 * Returns decrypted object or throws
 */
function decryptPayload(encryptedPayload) {
  const decrypted = decrypt(encryptedPayload);
  return JSON.parse(decrypted);
}

module.exports = {
  encrypt,
  decrypt,
  sha256,
  toBytes32,
  hashBiometric,
  hashDeviceId,
  hashOTP,
  decryptPayload,
};