// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlockAuth {

    // ─── Data Structures ──────────────────────────────────────────────────────

    struct User {
        bytes32 biometricHash;      // SHA-256 of fingerprint template
        bytes32 deviceId;           // Unique IoT device identifier
        bool    isRegistered;
        uint256 registeredAt;
        uint256 lastLoginAt;
        uint256 failedAttempts;
        bool    isLocked;
    }

    struct AuthEvent {
        address userAddress;
        uint256 timestamp;
        bool    success;
        string  method;             // "BIOMETRIC+OTP", "BIOMETRIC", etc.
        bytes32 deviceId;
        string  ipfsRef;            // optional IPFS log reference
    }

    struct OTPRecord {
        bytes32 otpHash;            // SHA-256 of the OTP
        uint256 expiresAt;          // Unix timestamp
        bool    used;
    }

    // ─── State Variables ──────────────────────────────────────────────────────

    address public owner;
    uint256 public constant OTP_VALIDITY   = 5 minutes;
    uint256 public constant MAX_FAILS      = 5;
    uint256 public totalAuthAttempts;
    uint256 public totalSuccessful;
    uint256 public totalFailed;

    mapping(address => User)      private users;
    mapping(address => OTPRecord) private otpRecords;
    AuthEvent[]                   private authLog;

    address[] private registeredUsers;   // for dashboard enumeration

    // ─── Events ───────────────────────────────────────────────────────────────

    event UserRegistered   (address indexed userAddr, bytes32 deviceId, uint256 timestamp);
    event AuthAttempt      (address indexed userAddr, bool success, string method, uint256 timestamp);
    event OTPGenerated     (address indexed userAddr, uint256 expiresAt);
    event AccountLocked    (address indexed userAddr, uint256 timestamp);
    event AccountUnlocked  (address indexed userAddr, uint256 timestamp);

    // ─── Modifiers ────────────────────────────────────────────────────────────

    modifier onlyOwner() {
        require(msg.sender == owner, "BlockAuth: caller is not the owner");
        _;
    }

    modifier onlyRegistered() {
        require(users[msg.sender].isRegistered, "BlockAuth: user not registered");
        _;
    }

    modifier notLocked() {
        require(!users[msg.sender].isLocked, "BlockAuth: account is locked");
        _;
    }

    // ─── Constructor ──────────────────────────────────────────────────────────

    constructor() {
        owner = msg.sender;
    }

    // ─── Registration ─────────────────────────────────────────────────────────

    /**
     * @dev Register a new user with their biometric hash and device ID.
     *      Called by the backend once fingerprint is enrolled.
     */
    function registerUser(
        address  userAddr,
        bytes32  biometricHash,
        bytes32  deviceId
    ) external onlyOwner {
        require(!users[userAddr].isRegistered, "BlockAuth: already registered");
        require(biometricHash != bytes32(0),   "BlockAuth: invalid biometric hash");
        require(deviceId      != bytes32(0),   "BlockAuth: invalid device ID");

        users[userAddr] = User({
            biometricHash  : biometricHash,
            deviceId       : deviceId,
            isRegistered   : true,
            registeredAt   : block.timestamp,
            lastLoginAt    : 0,
            failedAttempts : 0,
            isLocked       : false
        });

        registeredUsers.push(userAddr);
        emit UserRegistered(userAddr, deviceId, block.timestamp);
    }

    // ─── OTP Flow ─────────────────────────────────────────────────────────────

    /**
     * @dev Store a hashed OTP on-chain after biometric passes (Step 3 of paper).
     *      The actual OTP value is sent to the user's phone off-chain.
     */
    function storeOTP(
        address userAddr,
        bytes32 otpHash
    ) external onlyOwner {
        require(users[userAddr].isRegistered, "BlockAuth: user not registered");
        require(!users[userAddr].isLocked,    "BlockAuth: account locked");

        otpRecords[userAddr] = OTPRecord({
            otpHash  : otpHash,
            expiresAt: block.timestamp + OTP_VALIDITY,
            used     : false
        });

        emit OTPGenerated(userAddr, block.timestamp + OTP_VALIDITY);
    }

    // ─── Authentication ───────────────────────────────────────────────────────

    /**
     * @dev Full MFA authentication — verifies biometric hash + OTP hash.
     *      Matches the 5-step workflow in Section III-C of the paper.
     */
    function authenticate(
        address userAddr,
        bytes32 biometricHash,
        bytes32 otpHash,
        bytes32 deviceId
    ) external onlyOwner returns (bool) {
        totalAuthAttempts++;

        User storage u = users[userAddr];

        // Guard: existence + lock
        if (!u.isRegistered) {
            _recordFailure(userAddr, "NOT_REGISTERED", deviceId);
            return false;
        }
        if (u.isLocked) {
            _recordFailure(userAddr, "ACCOUNT_LOCKED", deviceId);
            return false;
        }

        // Guard: device binding
        if (u.deviceId != deviceId) {
            _handleFail(userAddr, deviceId, "DEVICE_MISMATCH");
            return false;
        }

        // Guard: biometric match
        if (u.biometricHash != biometricHash) {
            _handleFail(userAddr, deviceId, "BIOMETRIC_FAIL");
            return false;
        }

        // Guard: OTP validity
        OTPRecord storage otp = otpRecords[userAddr];
        if (otp.otpHash   != otpHash)           { _handleFail(userAddr, deviceId, "OTP_MISMATCH");  return false; }
        if (block.timestamp > otp.expiresAt)    { _handleFail(userAddr, deviceId, "OTP_EXPIRED");   return false; }
        if (otp.used)                           { _handleFail(userAddr, deviceId, "OTP_REUSED");    return false; }

        // ✅ All checks passed
        otp.used              = true;
        u.failedAttempts      = 0;
        u.lastLoginAt         = block.timestamp;
        totalSuccessful++;

        authLog.push(AuthEvent({
            userAddress : userAddr,
            timestamp   : block.timestamp,
            success     : true,
            method      : "BIOMETRIC+OTP",
            deviceId    : deviceId,
            ipfsRef     : ""
        }));

        emit AuthAttempt(userAddr, true, "BIOMETRIC+OTP", block.timestamp);
        return true;
    }

    // ─── Internal Helpers ─────────────────────────────────────────────────────

    function _handleFail(address userAddr, bytes32 deviceId, string memory reason) internal {
        users[userAddr].failedAttempts++;
        if (users[userAddr].failedAttempts >= MAX_FAILS) {
            users[userAddr].isLocked = true;
            emit AccountLocked(userAddr, block.timestamp);
        }
        _recordFailure(userAddr, reason, deviceId);
    }

    function _recordFailure(address userAddr, string memory reason, bytes32 deviceId) internal {
        totalFailed++;
        authLog.push(AuthEvent({
            userAddress : userAddr,
            timestamp   : block.timestamp,
            success     : false,
            method      : reason,
            deviceId    : deviceId,
            ipfsRef     : ""
        }));
        emit AuthAttempt(userAddr, false, reason, block.timestamp);
    }

    // ─── Admin ────────────────────────────────────────────────────────────────

    function unlockAccount(address userAddr) external onlyOwner {
        require(users[userAddr].isLocked, "BlockAuth: not locked");
        users[userAddr].isLocked       = false;
        users[userAddr].failedAttempts = 0;
        emit AccountUnlocked(userAddr, block.timestamp);
    }

    function updateBiometricHash(address userAddr, bytes32 newHash) external onlyOwner {
        require(users[userAddr].isRegistered, "BlockAuth: not registered");
        users[userAddr].biometricHash = newHash;
    }

    // ─── View Functions (for dashboard) ───────────────────────────────────────

    function getUserInfo(address userAddr) external view returns (
        bool    isRegistered,
        bytes32 deviceId,
        uint256 registeredAt,
        uint256 lastLoginAt,
        uint256 failedAttempts,
        bool    isLocked
    ) {
        User storage u = users[userAddr];
        return (
            u.isRegistered,
            u.deviceId,
            u.registeredAt,
            u.lastLoginAt,
            u.failedAttempts,
            u.isLocked
        );
    }

    function getAuthLog(uint256 fromIndex, uint256 count) external view returns (AuthEvent[] memory) {
        uint256 total  = authLog.length;
        uint256 end    = fromIndex + count > total ? total : fromIndex + count;
        uint256 size   = end > fromIndex ? end - fromIndex : 0;
        AuthEvent[] memory page = new AuthEvent[](size);
        for (uint256 i = 0; i < size; i++) {
            page[i] = authLog[fromIndex + i];
        }
        return page;
    }

    function getAuthLogLength() external view returns (uint256) {
        return authLog.length;
    }

    function getStats() external view returns (
        uint256 attempts,
        uint256 successful,
        uint256 failed,
        uint256 registeredCount
    ) {
        return (totalAuthAttempts, totalSuccessful, totalFailed, registeredUsers.length);
    }

    function getRegisteredUsers() external view onlyOwner returns (address[] memory) {
        return registeredUsers;
    }

    function isUserRegistered(address userAddr) external view returns (bool) {
        return users[userAddr].isRegistered;
    }

    function getContractOwner() external view returns (address) {
        return owner;
    }
}