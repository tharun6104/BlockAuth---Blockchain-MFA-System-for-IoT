import React, { useState } from "react";
import StatCards    from "./components/StatCards";
import AuthChart    from "./components/AuthChart";
import AuthLogs     from "./components/AuthLogs";
import EventFeed    from "./components/EventFeed";
import DeviceStatus from "./components/DeviceStatus";
import useStats     from "./hooks/useStats";
import useWebSocket from "./hooks/useWebSocket";

export default function App() {
  const [refresh, setRefresh]   = useState(0);
  const { stats, logs, loading, error } = useStats(refresh);
  const { events, connected }   = useWebSocket();

  const triggerRefresh = () => setRefresh((r) => r + 1);

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb", fontFamily: "system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{
        background     : "#111827",
        borderBottom   : "1px solid #1f2937",
        padding        : "0 32px",
        display        : "flex",
        alignItems     : "center",
        justifyContent : "space-between",
        height         : 60,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}>🔐</span>
          <div>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>BlockAuth</span>
            <span style={{ color: "#6b7280", fontSize: 13, marginLeft: 8 }}>
              Blockchain MFA Dashboard
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: "#6b7280", fontSize: 12 }}>
            Chain ID: 1337 — Hardhat Local
          </span>
          <span style={{
            display: "flex", alignItems: "center", gap: 6,
            fontSize: 12, color: connected ? "#10b981" : "#ef4444",
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              background: connected ? "#10b981" : "#ef4444",
              display: "inline-block",
              boxShadow: connected ? "0 0 6px #10b981" : "none",
            }} />
            {connected ? "Connected" : "Disconnected"}
          </span>
          <button
            onClick={triggerRefresh}
            style={{
              padding: "6px 16px", borderRadius: 6,
              border: "1px solid #374151", background: "transparent",
              color: "#d1d5db", fontSize: 12, cursor: "pointer",
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "28px 32px" }}>

        {/* Error banner */}
        {error && (
          <div style={{
            background: "#fee2e2", border: "1px solid #fca5a5",
            borderRadius: 8, padding: "12px 16px", marginBottom: 20,
            color: "#991b1b", fontSize: 14,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {loading && !stats && (
          <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>
            Connecting to blockchain...
          </div>
        )}

        {/* Stats */}
        {stats && <StatCards stats={stats} />}

        {/* Chart + Event Feed side by side */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 24 }}>
          <AuthChart logs={logs} />
          <EventFeed events={events} connected={connected} />
        </div>

        {/* Auth Logs */}
        <AuthLogs logs={logs} />

        {/* Device Status */}
        <DeviceStatus onRefresh={triggerRefresh} />

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 32, color: "#9ca3af", fontSize: 12 }}>
          BlockAuth — Blockchain-based Multi-Factor Authentication for IoT
          &nbsp;|&nbsp; Smart Contract on Hardhat Local Network
        </div>
      </div>
    </div>
  );
} 