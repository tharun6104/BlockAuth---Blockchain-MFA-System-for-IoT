"""
ESP32 Device Simulator
Simulates the IoT device layer described in paper Section III-B
Hardware: ESP32/ESP8266 + R305 Fingerprint Sensor
"""

import time
import requests
from crypto_utils import encrypt_payload, sha256
from config       import BACKEND_URL, API_KEY, AES_SECRET


class ESP32Device:
    def __init__(self, device_id: str, user_address: str, label: str, fingerprint_template: str):
        self.device_id            = device_id
        self.user_address         = user_address
        self.label                = label
        self.fingerprint_template = fingerprint_template
        self.session              = requests.Session()
        self.session.headers.update({
            "x-api-key"   : API_KEY,
            "Content-Type": "application/json",
        })

    # ── Internal: send encrypted payload ─────────────────────────────────────

    def _post(self, endpoint: str, payload: dict, use_encryption: bool = True) -> dict:
        """
        Mirrors ESP32 behavior:
        1. Build payload
        2. Encrypt with AES-256 (paper Section III-A)
        3. Transmit via REST API (paper Section III-E)
        """
        url = f"{BACKEND_URL}{endpoint}"

        if use_encryption:
            encrypted = encrypt_payload(payload, AES_SECRET)
            body      = {"encrypted": encrypted}
        else:
            body = payload

        resp = self.session.post(url, json=body, timeout=10)
        resp.raise_for_status()
        return resp.json()

    # ── Step 1: Simulate fingerprint scan ────────────────────────────────────

    def scan_fingerprint(self) -> str:
        """
        Simulates R305 fingerprint sensor local verification.
        Paper: Section III-C Step 2 — local biometric verification.
        Returns the fingerprint template if match found.
        """
        print(f"   [R305] Scanning fingerprint...")
        time.sleep(0.5)   # simulate sensor read time
        print(f"   [R305] Match found — confidence: 98.7%")
        return self.fingerprint_template

    # ── Registration flow ─────────────────────────────────────────────────────

    def register(self) -> dict:
        """
        Enroll device + user on blockchain.
        Called once during device setup.
        """
        fp = self.scan_fingerprint()
        payload = {
            "userAddress"        : self.user_address,
            "fingerprintTemplate": fp,
            "deviceId"           : self.device_id,
        }
        return self._post("/api/auth/register", payload)

    # ── Authentication flow (paper Section III-C) ─────────────────────────────

    def request_otp(self) -> dict:
        """
        Step 3 of paper: biometric passed locally, request OTP for 2nd factor.
        """
        payload = {"userAddress": self.user_address}
        return self._post("/api/auth/request-otp", payload)

    def authenticate(self, otp: str) -> dict:
        """
        Steps 4-5 of paper:
        4. Encrypt verified result with AES-256
        5. Send to blockchain smart contract for verification
        """
        fp = self.scan_fingerprint()
        payload = {
            "userAddress"        : self.user_address,
            "fingerprintTemplate": fp,
            "otp"                : otp,
            "deviceId"           : self.device_id,
        }
        return self._post("/api/auth/verify", payload)

    # ── Status check ──────────────────────────────────────────────────────────

    def get_status(self) -> dict:
        resp = self.session.get(
            f"{BACKEND_URL}/api/auth/user/{self.user_address}",
            timeout=10
        )
        resp.raise_for_status()
        return resp.json()