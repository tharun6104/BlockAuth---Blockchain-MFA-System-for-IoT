import React from "react";

function Card({ label, value, sub, color }) {
  return (
    <div style={{
      background   : "#fff",
      border       : "1px solid #e5e7eb",
      borderRadius : 12,
      padding      : "20px 24px",
      flex         : 1,
      minWidth     : 160,
      borderTop    : `4px solid ${color}`,
    }}>
      <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>{label}</p>
      <p style={{ margin: "8px 0 4px", fontSize: 32, fontWeight: 700, color: "#111827" }}>{value ?? "—"}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>{sub}</p>}
    </div>
  );
}

export default function StatCards({ stats }) {
  if (!stats) return null;
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
      <Card label="Total Attempts"    value={stats.totalAttempts}   color="#6366f1" sub="All auth requests" />
      <Card label="Successful"        value={stats.totalSuccessful} color="#10b981" sub="Access granted" />
      <Card label="Failed"            value={stats.totalFailed}     color="#ef4444" sub="Access denied" />
      <Card label="Registered Devices" value={stats.registeredUsers} color="#f59e0b" sub="On blockchain" />
      <Card label="Success Rate"      value={`${stats.successRate}%`} color="#3b82f6" sub="Overall accuracy" />
    </div>
  );
}