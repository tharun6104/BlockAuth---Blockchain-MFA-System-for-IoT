<div align="center">

# 🔐 BlockAuth

### Blockchain-based Multi-Factor Authentication System for IoT

[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity)](https://soliditylang.org)
[![Ethereum](https://img.shields.io/badge/Ethereum-Hardhat-F7DF1E?style=for-the-badge&logo=ethereum&logoColor=black)](https://hardhat.org)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)

*A research prototype built on the IEEE conference paper:*
**"A Blockchain-based Multi-Factor Authentication System for IoT"**
*Vel Tech University, Chennai*

---

![BlockAuth Dashboard](https://img.shields.io/badge/Dashboard-Live-10b981?style=flat-square)
![Smart Contract](https://img.shields.io/badge/Smart%20Contract-Solidity-363636?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Module Guide](#-module-guide)
- [API Reference](#-api-reference)
- [Research Paper](#-research-paper)
- [Team](#-team)

---

## 🌐 Overview

**BlockAuth** is a decentralized Multi-Factor Authentication (MFA) system designed specifically for IoT environments. It replaces vulnerable centralized authentication servers with an immutable blockchain ledger, combining:

- 🧬 **Biometric Authentication** — Fingerprint verification via R305 sensor
- 🔢 **OTP Authentication** — Time-limited one-time passwords
- ⛓️ **Blockchain Verification** — Immutable on-chain audit trail
- 🔒 **AES-256-GCM Encryption** — End-to-end encrypted payloads

> Every authentication attempt — success or failure — is permanently recorded on the blockchain, making the system transparent, tamper-proof, and auditable.

---

## 🏗️ Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                     BlockAuth System                         │
├─────────────────┬───────────────────┬───────────────────────┤
│   IoT Layer     │   Backend Layer   │   Blockchain Layer    │
│                 │                   │                       │
│  ESP32/ESP8266  │   Node.js API     │  Ethereum Network     │
│  R305 Sensor    │   Express Server  │  Smart Contracts      │
│  AES-256 Enc.   │   WebSocket       │  Solidity 0.8.19      │
│  MQTT/REST      │   REST API        │  Hardhat/Sepolia      │
└────────┬────────┴────────┬──────────┴──────────┬────────────┘
         │                 │                      │
         └─────────────────┼──────────────────────┘
                           │
                  ┌────────▼────────┐
                  │  React Dashboard │
                  │  Real-time Stats │
                  │  Live Event Feed │
                  │  Auth Log Table  │
                  └─────────────────┘
```

### Authentication Flow (5-Step Process)
```
User → [1] Trigger Auth Request on IoT Device
     → [2] Local Fingerprint Verification (R305)
     → [3] OTP Generated & Hash Stored on Blockchain
     → [4] Credentials Encrypted with AES-256-GCM
     → [5] Smart Contract Verifies & Logs Immutably
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **Decentralized Auth** | No single point of failure — distributed blockchain trust |
| 🧬 **Biometric MFA** | Fingerprint + OTP dual-factor verification |
| ⛓️ **Immutable Audit Log** | Every auth event permanently recorded on-chain |
| 🛡️ **Replay Attack Prevention** | Timestamp validation + OTP expiry (5 min) |
| 🔒 **AES-256-GCM Encryption** | Military-grade encryption for all payloads |
| 📊 **Real-time Dashboard** | Live stats, charts, and event feed via WebSocket |
| 🔌 **IoT Optimized** | Lightweight ECC cryptography for resource-constrained devices |
| 🚫 **Account Lockout** | Auto-locks after 5 failed attempts |
| 📱 **Device Registry** | On-chain device identity management |

---

## 🛠️ Tech Stack

### Blockchain
- **Solidity 0.8.19** — Smart contract development
- **Hardhat** — Local Ethereum development environment
- **Ethers.js v6** — Blockchain interaction library
- **Proof-of-Authority** — Consensus mechanism for IoT efficiency

### Backend
- **Node.js 18** — Runtime environment
- **Express.js** — REST API framework
- **WebSocket (ws)** — Real-time event broadcasting
- **AES-256-GCM** — Payload encryption (Node.js crypto)
- **ECC (Elliptic Curve Cryptography)** — Key exchange

### Frontend
- **React 18** — Dashboard UI
- **Recharts** — Authentication analytics charts
- **Axios** — HTTP client
- **WebSocket API** — Live blockchain event feed

### IoT Simulator
- **Python 3.8+** — Device simulation
- **PyCryptodome** — AES-256 encryption
- **Requests** — HTTP communication
- **websocket-client** — Real-time event listener

---

## 📁 Project Structure
```
blockauth-system/
│
├── 📁 blockchain/                  # Ethereum smart contracts
│   ├── contracts/
│   │   └── BlockAuth.sol           # Main MFA smart contract
│   ├── scripts/
│   │   └── deploy.js               # Deployment script
│   ├── test/
│   │   └── BlockAuth.test.js       # 12 contract unit tests
│   └── hardhat.config.js
│
├── 📁 backend/                     # Node.js API server
│   ├── src/
│   │   ├── config/
│   │   │   └── blockchain.js       # Ethers.js provider setup
│   │   ├── middleware/
│   │   │   ├── auth.js             # API key validation
│   │   │   └── errorHandler.js     # Global error handling
│   │   ├── routes/
│   │   │   ├── auth.js             # Register, OTP, verify routes
│   │   │   └── dashboard.js        # Stats and logs routes
│   │   ├── services/
│   │   │   ├── blockchainService.js # Smart contract calls
│   │   │   ├── cryptoService.js     # AES-256, hashing
│   │   │   └── otpService.js        # OTP generation & delivery
│   │   └── websocket/
│   │       └── wsServer.js          # Real-time WebSocket server
│   └── server.js                    # Entry point
│
├── 📁 iot-simulator/               # Python ESP32 simulator
│   ├── simulator.py                # Interactive CLI simulator
│   ├── device.py                   # ESP32 device class
│   ├── crypto_utils.py             # AES-256 (matches backend)
│   └── config.py                   # Device configuration
│
├── 📁 dashboard/                   # React web dashboard
│   └── src/
│       ├── api/
│       │   └── blockauth.js        # API client
│       ├── components/
│       │   ├── StatCards.js        # KPI summary cards
│       │   ├── AuthChart.js        # Activity bar chart
│       │   ├── AuthLogs.js         # Blockchain log table
│       │   ├── EventFeed.js        # Live WebSocket feed
│       │   ├── DeviceStatus.js     # Device registry panel
│       │   └── RegisterDevice.js   # MFA auth panel
│       ├── hooks/
│       │   ├── useStats.js         # Stats polling hook
│       │   └── useWebSocket.js     # WebSocket hook
│       └── App.js                  # Main app with tabs
│
├── start.bat                       # One-command startup (Windows)
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Python | 3.8+ | [python.org](https://python.org) |
| Git | Latest | [git-scm.com](https://git-scm.com) |

### Installation
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/blockauth-system.git
cd blockauth-system

# Install blockchain dependencies
cd blockchain && npm install && cd ..

# Install backend dependencies
cd backend && npm install && cd ..

# Install dashboard dependencies
cd dashboard && npm install && cd ..

# Install IoT simulator dependencies
cd iot-simulator
pip install requests pycryptodome websocket-client colorama
cd ..
```

### Running the System

**Option 1 — One command (Windows):**
```bash
.\start.bat
```

**Option 2 — Manual (all platforms):**
```bash
# Terminal 1: Start blockchain node
cd blockchain
npx hardhat node

# Terminal 2: Deploy smart contract
cd blockchain
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start backend API
cd backend
npm run dev

# Terminal 4: Start dashboard
cd dashboard
npm start

# Terminal 5: Run IoT simulator
cd iot-simulator
python simulator.py
```

### Access Points

| Service | URL |
|---------|-----|
| 🖥️ Dashboard | http://localhost:3000 |
| ⚙️ Backend API | http://localhost:3001 |
| ⛓️ Blockchain RPC | http://localhost:8545 |

---

## 📦 Module Guide

### Module 1 — Blockchain Layer
Smart contract with user registration, MFA authentication, OTP storage, and immutable event logging.
```bash
cd blockchain
npx hardhat compile   # Compile contracts
npx hardhat test      # Run 12 unit tests
npx hardhat node      # Start local blockchain
```

### Module 2 — Backend API
REST API bridging IoT devices and blockchain. Handles AES-256 encryption, OTP generation, and WebSocket events.
```bash
cd backend
npm run dev    # Development with hot reload
npm start      # Production
```

### Module 3 — IoT Simulator
Python simulator mimicking ESP32 + R305 fingerprint sensor. Sends encrypted authentication payloads.
```bash
cd iot-simulator
python simulator.py
```

### Module 4 — Web Dashboard
Real-time React dashboard with live stats, blockchain event feed, authentication logs, and device registry.
```bash
cd dashboard
npm start      # Development
npm run build  # Production build
```

---

## 🔌 API Reference

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register IoT device on blockchain | API Key |
| `POST` | `/api/auth/request-otp` | Generate & store OTP hash on-chain | API Key |
| `POST` | `/api/auth/verify` | Full MFA verification via smart contract | API Key |
| `GET` | `/api/auth/user/:address` | Get user blockchain status | API Key |
| `POST` | `/api/auth/unlock` | Unlock locked account | API Key |

### Dashboard Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/stats` | Live blockchain statistics |
| `GET` | `/api/dashboard/logs` | Paginated auth event log |
| `GET` | `/health` | Service health check |

### WebSocket Events

| Event | Trigger |
|-------|---------|
| `AUTH_SUCCESS` | Successful MFA authentication |
| `AUTH_FAILED` | Failed authentication attempt |
| `USER_REGISTERED` | New device enrolled on blockchain |
| `ACCOUNT_UNLOCKED` | Locked account restored |

---

## 📄 Research Paper

This system is a working prototype implementation of the IEEE conference paper:

> **"A Blockchain-based Multi-Factor Authentication System for IoT"**
> Dr. T. Kamaleshwar, N. Pranavi Sai, P. Tharun Reddy
> Department of Computer Science and Engineering
> Vel Tech University, Chennai, India

### Paper → Implementation Mapping

| Paper Section | Implementation |
|---------------|----------------|
| Section III-A — Encryption Layer | `cryptoService.js` + `crypto_utils.py` |
| Section III-B — Hardware Components | `iot-simulator/` (ESP32 + R305 simulation) |
| Section III-C — Authentication Workflow | `routes/auth.js` (5-step MFA flow) |
| Section III-D — Blockchain Integration | `contracts/BlockAuth.sol` |
| Section III-E — Communication Flow | WebSocket + REST API |
| Section IV — Experimentation | Dashboard stats + charts |

---

## 👥 Team

| Name | Role | University |
|------|------|-----------|
| **Dr. T. Kamaleshwar** | Project Guide | Vel Tech University |
| **N. Pranavi Sai** | Developer | Vel Tech University |
| **P. Tharun Reddy** | Developer | Vel Tech University |

---

## 📜 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ at Vel Tech University, Chennai**

⭐ Star this repo if you found it useful!

</div>
