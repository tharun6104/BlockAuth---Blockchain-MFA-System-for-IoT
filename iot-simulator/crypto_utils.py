"""
AES-256-GCM encryption — must match backend/src/services/cryptoService.js exactly
Paper reference: Section III-A (Encryption Layer)
"""

import os
import json
import hashlib
from Crypto.Cipher  import AES
from Crypto.Random  import get_random_bytes


def _derive_key(secret: str) -> bytes:
    """SHA-256 of the secret → 32-byte key (matches Node.js implementation)"""
    return hashlib.sha256(secret.encode()).digest()


def encrypt(plaintext: str, secret: str) -> str:
    """
    AES-256-GCM encryption.
    Output format: iv_hex:tag_hex:ciphertext_hex
    Matches the Node.js encrypt() in cryptoService.js
    """
    key  = _derive_key(secret)
    iv   = get_random_bytes(16)

    cipher    = AES.new(key, AES.MODE_GCM, nonce=iv)
    ciphertext, tag = cipher.encrypt_and_digest(plaintext.encode("utf-8"))

    return f"{iv.hex()}:{tag.hex()}:{ciphertext.hex()}"


def decrypt(encrypted_str: str, secret: str) -> str:
    """AES-256-GCM decryption"""
    parts = encrypted_str.split(":")
    if len(parts) != 3:
        raise ValueError("Invalid encrypted format")

    iv, tag, ciphertext = bytes.fromhex(parts[0]), bytes.fromhex(parts[1]), bytes.fromhex(parts[2])
    key    = _derive_key(secret)
    cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
    return cipher.decrypt_and_verify(ciphertext, tag).decode("utf-8")


def encrypt_payload(payload: dict, secret: str) -> str:
    """Encrypt a dict payload → encrypted string"""
    return encrypt(json.dumps(payload), secret)


def decrypt_payload(encrypted_str: str, secret: str) -> dict:
    """Decrypt an encrypted string → dict"""
    return json.loads(decrypt(encrypted_str, secret))


def sha256(data: str) -> str:
    return hashlib.sha256(data.encode()).hexdigest()