import { useEffect, useRef, useState, useCallback } from "react";
import { WS_URL } from "../api/blockauth";

export default function useWebSocket() {
  const [events,     setEvents]     = useState([]);
  const [connected,  setConnected]  = useState(false);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen  = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      setTimeout(connect, 3000);   // auto-reconnect
    };
    ws.onerror = () => ws.close();

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "CONNECTED") return;
        setEvents((prev) => [
          { ...msg, id: Date.now() + Math.random() },
          ...prev.slice(0, 49),   // keep last 50
        ]);
      } catch {}
    };
  }, []);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  return { events, connected };
}