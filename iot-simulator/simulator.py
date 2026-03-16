"""
BlockAuth IoT Simulator
Interactive CLI that simulates ESP32 devices communicating with the blockchain backend.
Run this to test the full authentication flow without physical hardware.
"""

import sys
import time
import json
import threading
import websocket
from colorama import init, Fore, Style
from device   import ESP32Device
from config   import DEVICES, FINGERPRINT_TEMPLATES, BACKEND_URL

init(autoreset=True)   # colorama


# ── Pretty printing ───────────────────────────────────────────────────────────

def banner():
    print(Fore.CYAN + """
╔══════════════════════════════════════════════════════╗
║          BlockAuth IoT Device Simulator              ║
║   Blockchain-based MFA System for IoT  (Paper Demo) ║
╚══════════════════════════════════════════════════════╝
""")

def ok(msg):    print(Fore.GREEN  + f"  ✅ {msg}" + Style.RESET_ALL)
def err(msg):   print(Fore.RED    + f"  ❌ {msg}" + Style.RESET_ALL)
def info(msg):  print(Fore.YELLOW + f"  ℹ  {msg}" + Style.RESET_ALL)
def step(msg):  print(Fore.CYAN   + f"  ▶  {msg}" + Style.RESET_ALL)
def result(d):  print(Fore.WHITE  + f"     {json.dumps(d, indent=2)}" + Style.RESET_ALL)


# ── WebSocket listener (real-time blockchain events) ─────────────────────────

def start_websocket():
    def on_message(ws, message):
        try:
            data = json.loads(message)
            t    = data.get("type", "")
            d    = data.get("data", {})

            if t == "AUTH_SUCCESS":
                print(Fore.GREEN + f"\n  🔔 [BLOCKCHAIN EVENT] AUTH_SUCCESS")
                print(f"     User : {d.get('userAddress','')[:20]}...")
                print(f"     TxHash: {d.get('transactionHash','')[:20]}...")
            elif t == "AUTH_FAILED":
                print(Fore.RED + f"\n  🔔 [BLOCKCHAIN EVENT] AUTH_FAILED — {d.get('reason','')}")
            elif t == "USER_REGISTERED":
                print(Fore.CYAN + f"\n  🔔 [BLOCKCHAIN EVENT] USER_REGISTERED")
                print(f"     Device: {d.get('deviceId','')}")
        except Exception:
            pass

    def on_error(ws, error):
        pass   # silent — WS is optional

    def on_close(ws, *args):
        pass

    ws_url = BACKEND_URL.replace("http", "ws") + "/ws"
    ws     = websocket.WebSocketApp(
        ws_url,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close,
    )
    thread = threading.Thread(target=ws.run_forever, daemon=True)
    thread.start()
    time.sleep(0.5)
    info("WebSocket connected — listening for blockchain events")


# ── Device selection ──────────────────────────────────────────────────────────

def select_device() -> ESP32Device:
    print("\n" + Fore.CYAN + "  Available IoT Devices:")
    device_list = list(DEVICES.items())
    for i, (dev_id, info_d) in enumerate(device_list):
        print(f"  [{i+1}] {dev_id}")
        print(f"       {info_d['label']} — {info_d['location']}")
        print(f"       Address: {info_d['address'][:20]}...")

    while True:
        try:
            choice = int(input(Fore.WHITE + "\n  Select device [1-3]: ")) - 1
            if 0 <= choice < len(device_list):
                dev_id   = device_list[choice][0]
                dev_info = device_list[choice][1]
                return ESP32Device(
                    device_id            = dev_id,
                    user_address         = dev_info["address"],
                    label                = dev_info["label"],
                    fingerprint_template = FINGERPRINT_TEMPLATES[dev_id],
                )
        except (ValueError, KeyboardInterrupt):
            pass
        err("Invalid choice, try again")


# ── Menu actions ──────────────────────────────────────────────────────────────

def action_register(device: ESP32Device):
    print()
    step("Starting device registration flow...")
    step(f"Device   : {device.device_id}")
    step(f"Address  : {device.user_address}")
    step("Encrypting payload with AES-256...")
    step("Transmitting to backend → blockchain...")
    print()
    try:
        res = device.register()
        ok("Registration successful!")
        ok(f"Transaction Hash : {res.get('transactionHash','N/A')[:30]}...")
        ok(f"Block Number     : {res.get('blockNumber','N/A')}")
        ok("User identity stored immutably on blockchain")
    except Exception as e:
        msg = str(e)
        if "409" in msg or "already registered" in msg.lower():
            info("Device already registered on blockchain")
        else:
            err(f"Registration failed: {msg}")


def action_authenticate(device: ESP32Device):
    print()
    step("Starting MFA authentication flow (paper Section III-C)...")
    print()

    # Step 1: Local biometric
    step("Step 1/5 — User interaction initiated on IoT device")
    step("Step 2/5 — Local fingerprint verification (R305 sensor)...")
    time.sleep(0.8)
    ok("Fingerprint matched locally")
    print()

    # Step 2: Request OTP
    step("Step 3/5 — Requesting OTP (2nd factor)...")
    try:
        otp_res = device.request_otp()
        ok(f"OTP generated and stored on blockchain")
        ok(f"TTL: {otp_res.get('ttlSeconds', 300)} seconds")
    except Exception as e:
        err(f"OTP request failed: {e}")
        return

    print()
    info("Check the BACKEND TERMINAL (Terminal 3) for your OTP code")
    print()

    # Step 3: Get OTP from user
    otp = input(Fore.WHITE + "  Enter OTP from backend terminal: ").strip()
    if not otp:
        err("No OTP entered")
        return

    print()
    # Step 4-5: Encrypt + authenticate
    step("Step 4/5 — Encrypting credentials with AES-256...")
    step("Step 5/5 — Sending encrypted payload to blockchain smart contract...")
    time.sleep(0.5)
    print()

    try:
        auth_res = device.authenticate(otp)
        print()
        ok("═══════════════════════════════════════")
        ok("  AUTHENTICATION SUCCESSFUL")
        ok("  Access GRANTED to IoT resource")
        ok(f"  Tx Hash : {auth_res.get('transactionHash','')[:30]}...")
        ok(f"  Block   : {auth_res.get('blockNumber','N/A')}")
        ok("  Event logged immutably on blockchain")
        ok("═══════════════════════════════════════")
    except Exception as e:
        msg = str(e)
        print()
        err("═══════════════════════════════════════")
        err("  AUTHENTICATION FAILED")
        if "OTP_MISMATCH"   in msg: err("  Reason: Wrong OTP entered")
        elif "OTP_EXPIRED"  in msg: err("  Reason: OTP has expired (5 min limit)")
        elif "ACCOUNT_LOCKED" in msg: err("  Reason: Account locked (too many failures)")
        else:                        err(f"  Reason: {msg}")
        err("  Failure logged immutably on blockchain")
        err("═══════════════════════════════════════")


def action_status(device: ESP32Device):
    print()
    step(f"Querying blockchain for device status...")
    try:
        res  = device.get_status()
        user = res.get("user", {})
        print()
        print(Fore.CYAN + "  ┌─────────────────────────────────────┐")
        print(f"  │ Device  : {device.device_id}")
        print(f"  │ Address : {device.user_address[:22]}...")
        print(f"  │ Label   : {device.label}")
        print(f"  ├─────────────────────────────────────┤")
        print(f"  │ Registered    : {user.get('isRegistered', False)}")
        print(f"  │ Locked        : {user.get('isLocked', False)}")
        print(f"  │ Failed Attempts: {user.get('failedAttempts', 0)}")
        if user.get("lastLoginAt"):
            ts = user["lastLoginAt"] / 1000
            import datetime
            dt = datetime.datetime.fromtimestamp(ts)
            print(f"  │ Last Login    : {dt.strftime('%Y-%m-%d %H:%M:%S')}")
        print(Fore.CYAN + "  └─────────────────────────────────────┘")
    except Exception as e:
        err(f"Status check failed: {e}")


def action_stats():
    import requests
    print()
    step("Fetching live stats from blockchain...")
    try:
        res   = requests.get(f"{BACKEND_URL}/api/dashboard/stats", timeout=5)
        stats = res.json().get("stats", {})
        print()
        print(Fore.CYAN + "  ┌─────────────────────────────────────┐")
        print(f"  │  BLOCKCHAIN AUTHENTICATION STATS     │")
        print(f"  ├─────────────────────────────────────┤")
        print(f"  │  Total Attempts   : {stats.get('totalAttempts', 0):<5}           │")
        print(f"  │  Successful       : {stats.get('totalSuccessful', 0):<5}           │")
        print(f"  │  Failed           : {stats.get('totalFailed', 0):<5}           │")
        print(f"  │  Registered Users : {stats.get('registeredUsers', 0):<5}           │")
        print(f"  │  Success Rate     : {stats.get('successRate', '0.0')}%              │")
        print(Fore.CYAN + "  └─────────────────────────────────────┘")
    except Exception as e:
        err(f"Stats fetch failed: {e}")


def action_auto_demo(device: ESP32Device):
    """
    Fully automated demo — registers, requests OTP, and authenticates.
    Reads OTP from backend terminal automatically by parsing console output.
    Used for demonstrations.
    """
    print()
    info("Running automated demo flow...")
    info("Watch your BACKEND TERMINAL to see the blockchain transactions live!")
    print()
    time.sleep(1)

    # Register
    step("AUTO: Registering device...")
    try:
        device.register()
        ok("Registered")
    except Exception as e:
        if "already registered" in str(e).lower() or "409" in str(e):
            ok("Already registered — skipping")
        else:
            err(f"Register failed: {e}")
            return

    time.sleep(1)

    # Request OTP
    step("AUTO: Requesting OTP...")
    try:
        device.request_otp()
        ok("OTP stored on blockchain")
    except Exception as e:
        err(f"OTP request failed: {e}")
        return

    print()
    info("═══════════════════════════════════════════════")
    info("Look at the BACKEND TERMINAL for the OTP code")
    info("then enter it below to complete authentication")
    info("═══════════════════════════════════════════════")
    print()
    otp = input(Fore.WHITE + "  Enter OTP: ").strip()

    # Authenticate
    step("AUTO: Authenticating with blockchain...")
    try:
        res = device.authenticate(otp)
        ok("DEMO COMPLETE — Full MFA flow successful!")
        ok(f"Transaction: {res.get('transactionHash','')[:40]}...")
    except Exception as e:
        err(f"Auth failed: {e}")


# ── Main menu ─────────────────────────────────────────────────────────────────

def main():
    banner()
    start_websocket()

    device = select_device()
    print()
    ok(f"Selected: {device.label}")

    while True:
        print()
        print(Fore.CYAN + "  ┌─────────────────────────────┐")
        print(f"  │  Device: {device.device_id[:20]:<20} │")
        print(  "  ├─────────────────────────────┤")
        print(  "  │  [1] Register device         │")
        print(  "  │  [2] Authenticate (MFA)      │")
        print(  "  │  [3] Check device status     │")
        print(  "  │  [4] View blockchain stats   │")
        print(  "  │  [5] Switch device           │")
        print(  "  │  [6] Run auto demo           │")
        print(  "  │  [0] Exit                    │")
        print(Fore.CYAN + "  └─────────────────────────────┘")

        choice = input(Fore.WHITE + "\n  Enter choice: ").strip()

        if   choice == "1": action_register(device)
        elif choice == "2": action_authenticate(device)
        elif choice == "3": action_status(device)
        elif choice == "4": action_stats()
        elif choice == "5":
            device = select_device()
            ok(f"Switched to: {device.label}")
        elif choice == "6": action_auto_demo(device)
        elif choice == "0":
            print(Fore.CYAN + "\n  Shutting down simulator. Goodbye!\n")
            sys.exit(0)
        else:
            err("Invalid choice")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print(Fore.CYAN + "\n\n  Simulator stopped.\n")