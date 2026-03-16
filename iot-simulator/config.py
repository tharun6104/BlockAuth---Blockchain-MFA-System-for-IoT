# ── Device Configuration ──────────────────────────────────────────────────────
# Mirrors what would be flashed onto a real ESP32

BACKEND_URL  = "http://localhost:3001"
API_KEY      = "blockauth-api-key-2024"
AES_SECRET   = "blockauth-aes-256-secret-key-32ch"

# Simulated devices — each represents one ESP32 unit
DEVICES = {
    "ESP32_DEVICE_001": {
        "address"  : "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        "label"    : "Smart Door Lock - Main Entrance",
        "location" : "Building A, Floor 1",
    },
    "ESP32_DEVICE_002": {
        "address"  : "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
        "label"    : "Smart Door Lock - Server Room",
        "location" : "Building A, Floor 3",
    },
    "ESP32_DEVICE_003": {
        "address"  : "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
        "label"    : "Industrial Sensor Gateway",
        "location" : "Factory Floor",
    },
}

# Simulated fingerprint templates per device
# In real hardware the R305 sensor produces a binary template
# Here we simulate that with a deterministic string
FINGERPRINT_TEMPLATES = {
    "ESP32_DEVICE_001": "fp_template_user_001_whorls_pattern",
    "ESP32_DEVICE_002": "fp_template_user_002_loops_pattern",
    "ESP32_DEVICE_003": "fp_template_user_003_arches_pattern",
}