import React from "react";

function Badge({ success }) {
  return (
    <span style={{
      padding      : "2px 10px",
      borderRadius : 20,
      fontSize     : 11,
      fontWeight   : 600,
      background   : success ? "#d1fae5" : "#fee2e2",
      color        : success ? "#065f46" : "#991b1b",
    }}>
      {success ? "SUCCESS" : "FAILED"}
    </span>
  );
}

export default function AuthLogs({ logs }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb",
      borderRadius: 12, padding: "20px 24px", marginBottom: 24,
    }}>
      <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "#111827" }}>
        Authentication Log — Immutable Blockchain Record
      </h3>

      {logs.length === 0 ? (
        <p style={{ color: "#9ca3af", textAlign: "center", padding: 24 }}>
          No events yet. Run the IoT simulator.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f3f4f6" }}>
                {["Status","User Address","Method","Device ID","Time"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left",
                    color: "#6b7280", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} style={{
                  borderBottom : "1px solid #f9fafb",
                  background   : i % 2 === 0 ? "#fff" : "#fafafa",
                }}>
                  <td style={{ padding: "10px 12px" }}><Badge success={log.success} /></td>
                  <td style={{ padding: "10px 12px", fontFamily: "monospace", color: "#374151" }}>
                    {log.userAddress?.slice(0, 16)}...
                  </td>
                  <td style={{ padding: "10px 12px", color: "#374151" }}>{log.method}</td>
                  <td style={{ padding: "10px 12px", fontFamily: "monospace", fontSize: 11, color: "#6b7280" }}>
                    {log.deviceId?.slice(0, 18)}...
                  </td>
                  <td style={{ padding: "10px 12px", color: "#9ca3af", whiteSpace: "nowrap" }}>
                    {log.timeAgo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}