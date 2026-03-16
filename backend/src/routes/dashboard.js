const express    = require("express");
const router     = express.Router();
const blockchain = require("../services/blockchainService");

// ── GET /api/dashboard/stats ─────────────────────────────────────────────────
router.get("/stats", async (req, res, next) => {
  try {
    const stats = await blockchain.getStats();
    res.json({ success: true, stats });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/dashboard/logs ──────────────────────────────────────────────────
router.get("/logs", async (req, res, next) => {
  try {
    const page     = parseInt(req.query.page)     || 0;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const result   = await blockchain.getAuthLogs({ page, pageSize });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/dashboard/user/:address ─────────────────────────────────────────
router.get("/user/:address", async (req, res, next) => {
  try {
    const info = await blockchain.getUserInfo(req.params.address);
    res.json({ success: true, user: info });
  } catch (err) {
    next(err);
  }
});

module.exports = router;