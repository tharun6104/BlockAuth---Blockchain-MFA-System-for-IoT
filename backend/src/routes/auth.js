const express     = require("express");
const router      = express.Router();
const blockchain  = require("../services/blockchainService");
const otpSvc      = require("../services/otpService");
const crypto      = require("../services/cryptoService");
const { broadcastEvent } = require("../websocket/wsServer");

// ── POST /api/auth/register ──────────────────────────────────────────────────
// Called by IoT device during enrollment
router.post("/register", async (req, res, next) => {
  try {
    const { userAddress, fingerprintTemplate, deviceId, encrypted } = req.body;

    // Support both encrypted and plain payloads
    let payload = { userAddress, fingerprintTemplate, deviceId };
    if (encrypted) {
      payload = crypto.decryptPayload(encrypted);
    }

    if (!payload.userAddress || !payload.fingerprintTemplate || !payload.deviceId) {
      return res.status(400).json({ success: false, error: "Missing: userAddress, fingerprintTemplate, deviceId" });
    }

    // Check not already registered
    const already = await blockchain.isRegistered(payload.userAddress);
    if (already) {
      return res.status(409).json({ success: false, error: "User already registered" });
    }

    const result = await blockchain.registerUser(payload);

    broadcastEvent("USER_REGISTERED", {
      userAddress     : payload.userAddress,
      deviceId        : payload.deviceId,
      transactionHash : result.transactionHash,
      timestamp       : Date.now(),
    });

    res.status(201).json({
      success         : true,
      message         : "User registered on blockchain",
      transactionHash : result.transactionHash,
      blockNumber     : result.blockNumber,
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/request-otp ────────────────────────────────────────────────
// Step 2-3 of paper: biometric verified locally, now request OTP
router.post("/request-otp", async (req, res, next) => {
  try {
    const { userAddress, contact, encrypted } = req.body;

    let payload = { userAddress, contact };
    if (encrypted) {
      payload = crypto.decryptPayload(encrypted);
    }

    if (!payload.userAddress) {
      return res.status(400).json({ success: false, error: "Missing: userAddress" });
    }

    // Verify user is registered
    const registered = await blockchain.isRegistered(payload.userAddress);
    if (!registered) {
      return res.status(404).json({ success: false, error: "User not registered" });
    }

    // Check account not locked
    const userInfo = await blockchain.getUserInfo(payload.userAddress);
    if (userInfo.isLocked) {
      return res.status(403).json({ success: false, error: "Account locked. Contact admin." });
    }

    // Generate OTP
    const { otp, expiresAt } = otpSvc.createOTP(payload.userAddress);

    // Store OTP hash on blockchain
    await blockchain.storeOTPOnChain({ userAddress: payload.userAddress, otpValue: otp });

    // Deliver OTP
    await otpSvc.deliverOTP(payload.userAddress, otp, payload.contact);

    res.json({
      success    : true,
      message    : "OTP generated and stored on blockchain",
      expiresAt,
      ttlSeconds : otpSvc.getOTPTTL(payload.userAddress),
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/verify ────────────────────────────────────────────────────
// Steps 4-5 of paper: encrypt → send to blockchain → verify
router.post("/verify", async (req, res, next) => {
  try {
    const { userAddress, fingerprintTemplate, otp, deviceId, encrypted } = req.body;

    let payload = { userAddress, fingerprintTemplate, otp, deviceId };
    if (encrypted) {
      payload = crypto.decryptPayload(encrypted);
    }

    if (!payload.userAddress || !payload.fingerprintTemplate || !payload.otp || !payload.deviceId) {
      return res.status(400).json({
        success: false,
        error: "Missing: userAddress, fingerprintTemplate, otp, deviceId",
      });
    }

    // Off-chain OTP pre-check (saves gas on obvious failures)
    const otpCheck = otpSvc.verifyOTP(payload.userAddress, payload.otp);
    if (!otpCheck.valid) {
      broadcastEvent("AUTH_FAILED", {
        userAddress : payload.userAddress,
        reason      : otpCheck.reason,
        timestamp   : Date.now(),
      });
      return res.status(401).json({ success: false, error: otpCheck.reason });
    }

    // On-chain authentication (immutably logged)
    const result = await blockchain.authenticateUser({
      userAddress        : payload.userAddress,
      fingerprintTemplate: payload.fingerprintTemplate,
      otpValue           : payload.otp,
      deviceId           : payload.deviceId,
    });

    if (result.success) {
      otpSvc.consumeOTP(payload.userAddress);
      broadcastEvent("AUTH_SUCCESS", {
        userAddress     : payload.userAddress,
        transactionHash : result.transactionHash,
        timestamp       : Date.now(),
      });
      return res.json({
        success         : true,
        message         : "Authentication successful",
        transactionHash : result.transactionHash,
        blockNumber     : result.blockNumber,
      });
    }

    broadcastEvent("AUTH_FAILED", {
      userAddress     : payload.userAddress,
      transactionHash : result.transactionHash,
      timestamp       : Date.now(),
    });
    res.status(401).json({
      success         : false,
      error           : "Authentication failed — credentials did not match",
      transactionHash : result.transactionHash,
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/auth/user/:address ──────────────────────────────────────────────
router.get("/user/:address", async (req, res, next) => {
  try {
    const info = await blockchain.getUserInfo(req.params.address);
    res.json({ success: true, user: info });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/unlock ─────────────────────────────────────────────────────
router.post("/unlock", async (req, res, next) => {
  try {
    const { userAddress } = req.body;
    if (!userAddress) return res.status(400).json({ success: false, error: "Missing userAddress" });

    const result = await blockchain.unlockAccount(userAddress);
    broadcastEvent("ACCOUNT_UNLOCKED", { userAddress, timestamp: Date.now() });
    res.json({ success: true, transactionHash: result.transactionHash });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/encrypt-test ───────────────────────────────────────────────
// Dev utility: test AES-256 encryption
router.post("/encrypt-test", (req, res) => {
  const { plaintext } = req.body;
  if (!plaintext) return res.status(400).json({ error: "Missing plaintext" });
  const encrypted = crypto.encrypt(JSON.stringify(plaintext));
  const decrypted = crypto.decrypt(encrypted);
  res.json({ original: plaintext, encrypted, decrypted: JSON.parse(decrypted) });
});

module.exports = router;