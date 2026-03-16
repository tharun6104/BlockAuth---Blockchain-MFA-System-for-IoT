import React, { useState } from "react";
import { getUserInfo, unlockAccount } from "../api/blockauth";

const DEVICES = [
  { id: "ESP32_DEVICE_001", address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", label: "Main Entrance" },
  { id: "ESP32_DEVICE_002", address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", label: "Server Room" },
  { id: "ESP32_DEVICE_003", address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", label: "Factory Floor" },
];

function DeviceCard({ device, onRefresh }) {
  const [info,     setInfo]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [unlocking,setUnlocking]= useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getUserInfo(device.address);
      setInfo(res.data.user);
    } catch { setInfo(null); }
    setLoading(false);
  };

  const unlock = async () => {
    setUnlocking(true);
    try {
      await unlockAccount(device.address);
      await load();
      onRefresh();
    } catch {}
    setUnlocking(false);
  };

  const statusColor = !info
    ? "#9ca3af"
    : info.isLocked
    ? "#ef4444"
    : info.isRegistered
    ? "#10b981"
    : "#f59e0b";

  const statusText = !info
    ? "Unknown"
    : info.isLocked
    ? "Locked"
    : info.isRegistered
    ? "Active"
    : "Not Registered";

  return (
    <div style={{
      border: "1px solid #e5e7eb", borderRadius: 10,
      padding: "16px", background: "#fafafa",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#111827" }}>
            {device.id}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6b7280" }}>{device.label}</p>
        </div>
        <span style={{
          padding: "2px 8px", borderRadius: 20, fontSize: 11,
          fontWeight: 600, background: statusColor + "22", color: statusColor,
        }}>
          {statusText}
        </span>
      </div>

      {info && (
        <div style={{ marginTop: 12, fontSize: 12, color: "#6b7280", lineHeight: 1.8 }}>
          <div>Failed attempts: <strong>{info.failedAttempts}</strong></div>
          {info.lastLoginAt > 0 && (
            <div>Last login: <strong>{new Date(info.lastLoginAt).toLocaleString()}</strong></div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button onClick={load} disabled={loading} style={btnStyle("#6366f1")}>
          {loading ? "Loading..." : "Check Status"}
        </button>
        {info?.isLocked && (
          <button onClick={unlock} disabled={unlocking} style={btnStyle("#ef4444")}>
            {unlocking ? "Unlocking..." : "Unlock"}
          </button>
        )}
      </div>
    </div>
  );
}

const btnStyle = (color) => ({
  padding: "6px 14px", borderRadius: 6, border: "none",
  background: color, color: "#fff", fontSize: 12,
  fontWeight: 600, cursor: "pointer",
});

export default function DeviceStatus({ onRefresh }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb",
      borderRadius: 12, padding: "20px 24px", marginBottom: 24,
    }}>
      <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "#111827" }}>
        IoT Device Registry
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 12 }}>
        {DEVICES.map((d) => <DeviceCard key={d.id} device={d} onRefresh={onRefresh} />)}
      </div>
    </div>
  );
}