const { WebSocketServer } = require("ws");

let wss;
const clients = new Set();

function initWebSocket(server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws, req) => {
    clients.add(ws);
    console.log(`[WS] Client connected. Total: ${clients.size}`);

    // Send current status on connect
    ws.send(JSON.stringify({ type: "CONNECTED", message: "BlockAuth WebSocket ready", timestamp: Date.now() }));

    ws.on("close", () => {
      clients.delete(ws);
      console.log(`[WS] Client disconnected. Total: ${clients.size}`);
    });

    ws.on("error", (err) => {
      console.error("[WS] Error:", err.message);
      clients.delete(ws);
    });
  });

  console.log("✅ WebSocket server initialized on /ws");
  return wss;
}

function broadcastEvent(eventType, data) {
  const message = JSON.stringify({ type: eventType, data, timestamp: Date.now() });
  let count = 0;
  clients.forEach((ws) => {
    if (ws.readyState === 1) {   // OPEN
      ws.send(message);
      count++;
    }
  });
  if (count > 0) console.log(`[WS] Broadcast "${eventType}" to ${count} client(s)`);
}

function getClientCount() {
  return clients.size;
}

module.exports = { initWebSocket, broadcastEvent, getClientCount };