function apiKeyAuth(req, res, next) {
  // Allow dashboard websocket and health check without API key
  const openPaths = ["/health", "/api/dashboard/stats", "/api/dashboard/logs"];
  if (openPaths.some((p) => req.path.startsWith(p))) return next();

  const key = req.headers["x-api-key"] || req.query.apiKey;
  if (!key || key !== process.env.API_KEY) {
    return res.status(401).json({ success: false, error: "Unauthorized: invalid API key" });
  }
  next();
}

module.exports = { apiKeyAuth };