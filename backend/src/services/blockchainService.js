const { getContract }  = require("../config/blockchain");
const { hashBiometric, hashDeviceId, hashOTP } = require("./cryptoService");
const { ethers }       = require("ethers");

/**
 * Register a new user on the blockchain
 */
async function registerUser({ userAddress, fingerprintTemplate, deviceId }) {
  const contract       = getContract();
  const biometricHash  = hashBiometric(fingerprintTemplate);
  const deviceIdHash   = hashDeviceId(deviceId);

  console.log(`[Blockchain] Registering user: ${userAddress}`);

  const tx      = await contract.registerUser(userAddress, biometricHash, deviceIdHash);
  const receipt = await tx.wait();

  return {
    success         : true,
    transactionHash : receipt.hash,
    blockNumber     : receipt.blockNumber,
    biometricHash,
    deviceIdHash,
  };
}

/**
 * Store OTP hash on blockchain (after biometric passes)
 */
async function storeOTPOnChain({ userAddress, otpValue }) {
  const contract  = getContract();
  const otpHash   = hashOTP(otpValue);

  console.log(`[Blockchain] Storing OTP hash for: ${userAddress}`);

  const tx      = await contract.storeOTP(userAddress, otpHash);
  const receipt = await tx.wait();

  return {
    success         : true,
    transactionHash : receipt.hash,
    blockNumber     : receipt.blockNumber,
    otpHash,
  };
}

/**
 * Full MFA authentication — the core BlockAuth flow
 */
async function authenticateUser({ userAddress, fingerprintTemplate, otpValue, deviceId }) {
  const contract       = getContract();
  const biometricHash  = hashBiometric(fingerprintTemplate);
  const otpHash        = hashOTP(otpValue);
  const deviceIdHash   = hashDeviceId(deviceId);

  console.log(`[Blockchain] Authenticating user: ${userAddress}`);

  // Use staticCall first to check result without spending gas on failure
  const willSucceed = await contract.authenticate.staticCall(
    userAddress, biometricHash, otpHash, deviceIdHash
  );

  if (!willSucceed) {
    // Still send the tx so the failure is logged on-chain (immutably)
    const tx      = await contract.authenticate(userAddress, biometricHash, otpHash, deviceIdHash);
    const receipt = await tx.wait();
    return {
      success         : false,
      transactionHash : receipt.hash,
      blockNumber     : receipt.blockNumber,
    };
  }

  const tx      = await contract.authenticate(userAddress, biometricHash, otpHash, deviceIdHash);
  const receipt = await tx.wait();

  return {
    success         : true,
    transactionHash : receipt.hash,
    blockNumber     : receipt.blockNumber,
  };
}

/**
 * Get dashboard statistics
 */
async function getStats() {
  const contract = getContract();
  const stats    = await contract.getStats();
  return {
    totalAttempts  : Number(stats.attempts),
    totalSuccessful: Number(stats.successful),
    totalFailed    : Number(stats.failed),
    registeredUsers: Number(stats.registeredCount),
    successRate    : stats.attempts > 0
      ? ((Number(stats.successful) / Number(stats.attempts)) * 100).toFixed(1)
      : "0.0",
  };
}

/**
 * Get paginated authentication logs
 */
async function getAuthLogs({ page = 0, pageSize = 20 } = {}) {
  const contract  = getContract();
  const total     = Number(await contract.getAuthLogLength());
  const fromIndex = page * pageSize;

  if (fromIndex >= total && total > 0) {
    return { logs: [], total, page, pageSize };
  }

  const rawLogs = await contract.getAuthLog(fromIndex, pageSize);

  const logs = rawLogs.map((log) => ({
    userAddress : log.userAddress,
    timestamp   : Number(log.timestamp) * 1000,   // to ms
    success     : log.success,
    method      : log.method,
    deviceId    : log.deviceId,
    timeAgo     : timeAgo(Number(log.timestamp)),
  }));

  return { logs, total, page, pageSize };
}

/**
 * Get info about a specific user
 */
async function getUserInfo(userAddress) {
  const contract = getContract();
  const info     = await contract.getUserInfo(userAddress);
  return {
    isRegistered   : info.isRegistered,
    deviceId       : info.deviceId,
    registeredAt   : Number(info.registeredAt) * 1000,
    lastLoginAt    : Number(info.lastLoginAt)  * 1000,
    failedAttempts : Number(info.failedAttempts),
    isLocked       : info.isLocked,
  };
}

/**
 * Unlock a locked account
 */
async function unlockAccount(userAddress) {
  const contract = getContract();
  const tx       = await contract.unlockAccount(userAddress);
  const receipt  = await tx.wait();
  return { success: true, transactionHash: receipt.hash };
}

/**
 * Check if a user is registered
 */
async function isRegistered(userAddress) {
  const contract = getContract();
  return await contract.isUserRegistered(userAddress);
}

// ── Helper ──────────────────────────────────────────────────────────────────

function timeAgo(unixSeconds) {
  const diff = Math.floor(Date.now() / 1000) - unixSeconds;
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

module.exports = {
  registerUser,
  storeOTPOnChain,
  authenticateUser,
  getStats,
  getAuthLogs,
  getUserInfo,
  unlockAccount,
  isRegistered,
};