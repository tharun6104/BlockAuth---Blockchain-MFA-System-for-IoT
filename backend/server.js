require("dotenv").config();
const http    = require("http");
const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");

const { initBlockchain }     = require("./src/config/blockchain");
const { initWebSocket }      = require("./src/websocket/wsServer");
const { apiKeyAuth }         = require("./src/middleware/auth");
const { errorHandler }       = require("./src/middleware/errorHandler");
const authRoutes             = require("./src/routes/auth");
const dashboardRoutes        = require("./src/routes/dashboard");

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(apiKeyAuth);

// ── Routes ────────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status    : "ok",
    service   : "BlockAuth API",
    timestamp : new Date().toISOString(),
  });
});

app.use("/api/auth",      authRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
async function start() {
  try {
    // 1. Connect to blockchain
    await initBlockchain();

    // 2. Create HTTP server
    const server = http.createServer(app);

    // 3. Attach WebSocket
    initWebSocket(server);

    // 4. Listen
    server.listen(PORT, () => {
      console.log(`\n🚀 BlockAuth API running on http://localhost:${PORT}`);
      console.log(`🔌 WebSocket ready  at ws://localhost:${PORT}/ws`);
      console.log(`📋 Health check     at http://localhost:${PORT}/health\n`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    console.error("   Make sure Hardhat node is running: npx hardhat node");
    process.exit(1);
  }
}

start();