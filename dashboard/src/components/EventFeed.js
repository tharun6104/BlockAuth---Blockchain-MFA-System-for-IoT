import React from "react";

const EVENT_STYLES = {
  AUTH_SUCCESS     : { bg: "#d1fae5", color: "#065f46", icon: "✅" },
  AUTH_FAILED      : { bg: "#fee2e2", color: "#991b1b", icon: "❌" },
  USER_REGISTERED  : { bg: "#dbeafe", color: "#1e40af", icon: "📋" },
  ACCOUNT_UNLOCKED : { bg: "#fef3c7", color: "#92400e", icon: "🔓" },
};

export default function EventFeed({ events, connected }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb",
      borderRadius: 12, padding: "20px 24px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>
          Live Blockchain Events
        </h3>
        <span style={{
          display: "flex", alignItems: "center", gap: 6,
          fontSize: 12, color: connected ? "#10b981" : "#ef4444",
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: connected ? "#10b981" : "#ef4444",
            display: "inline-block",
          }} />
          {connected ? "Live" : "Reconnecting..."}
        </span>
      </div>

      {events.length === 0 ? (
        <p style={{ color: "#9ca3af", textAlign: "center", padding: 24, fontSize: 13 }}>
          Waiting for events... Run the IoT simulator.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
          {events.map((evt) => {
            const style = EVENT_STYLES[evt.type] || { bg: "#f3f4f6", color: "#374151", icon: "🔔" };
            return (
              <div key={evt.id} style={{
                background: style.bg, borderRadius: 8,
                padding: "10px 14px", fontSize: 13,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 600, color: style.color }}>
                    {style.icon} {evt.type}
                  </span>
                  <span style={{ color: "#9ca3af", fontSize: 11 }}>
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                {evt.data?.userAddress && (
                  <p style={{ margin: "4px 0 0", color: style.color, fontSize: 11, fontFamily: "monospace" }}>
                    {evt.data.userAddress?.slice(0, 30)}...
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}