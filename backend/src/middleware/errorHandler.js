function errorHandler(err, req, res, next) {
  console.error("[Error]", err.message);

  // Blockchain-specific errors
  if (err.message?.includes("BlockAuth:")) {
    return res.status(400).json({ success: false, error: err.message });
  }
  if (err.code === "CALL_EXCEPTION") {
    return res.status(400).json({ success: false, error: "Smart contract call failed" });
  }
  if (err.code === "ECONNREFUSED") {
    return res.status(503).json({ success: false, error: "Blockchain node not reachable. Is Hardhat running?" });
  }

  res.status(500).json({ success: false, error: "Internal server error" });
}

module.exports = { errorHandler };