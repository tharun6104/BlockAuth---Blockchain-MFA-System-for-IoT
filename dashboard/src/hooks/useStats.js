import { useState, useEffect, useCallback } from "react";
import { getStats, getLogs } from "../api/blockauth";

export default function useStats(refreshTrigger) {
  const [stats,   setStats]   = useState(null);
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async () => {
    try {
      const [sRes, lRes] = await Promise.all([
        getStats(),
        getLogs(0, 30),
      ]);
      setStats(sRes.data.stats);
      setLogs(lRes.data.logs || []);
      setError(null);
    } catch (e) {
      setError("Cannot reach backend. Is it running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch, refreshTrigger]);

  // Poll every 5 seconds
  useEffect(() => {
    const id = setInterval(fetch, 5000);
    return () => clearInterval(id);
  }, [fetch]);

  return { stats, logs, loading, error, refetch: fetch };
}