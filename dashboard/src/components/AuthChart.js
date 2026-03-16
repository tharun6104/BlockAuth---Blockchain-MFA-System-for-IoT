import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function AuthChart({ logs }) {
  // Group by hour
  const grouped = {};
  logs.forEach((log) => {
    const d   = new Date(log.timestamp);
    const key = `${d.getHours()}:00`;
    if (!grouped[key]) grouped[key] = { time: key, success: 0, failed: 0 };
    if (log.success) grouped[key].success++;
    else             grouped[key].failed++;
  });

  const data = Object.values(grouped).slice(-12);

  if (data.length === 0) {
    return (
      <div style={cardStyle}>
        <h3 style={titleStyle}>Authentication Activity</h3>
        <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>
          No authentication events yet.<br />
          Run the IoT simulator to generate data.
        </div>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <h3 style={titleStyle}>Authentication Activity (by hour)</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="success" fill="#10b981" name="Successful" radius={[4,4,0,0]} />
          <Bar dataKey="failed"  fill="#ef4444" name="Failed"     radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const cardStyle = {
  background: "#fff", border: "1px solid #e5e7eb",
  borderRadius: 12, padding: "20px 24px", marginBottom: 24,
};
const titleStyle = {
  margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "#111827",
};