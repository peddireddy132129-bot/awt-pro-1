import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { envConfig } from "../config/env.js";

export default function EnvInfoView() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .health()
      .then(setHealth)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="panel-grid">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Environment Management</h3>
        </div>
        <div className="popular-list">
          <div className="popular-item">
            <span>App Name (VITE_APP_NAME)</span>
            <strong>{envConfig.appName}</strong>
          </div>
          <div className="popular-item">
            <span>Build Mode</span>
            <strong>{envConfig.mode}</strong>
          </div>
          <div className="popular-item">
            <span>API Base URL (VITE_API_URL)</span>
            <strong style={{ wordBreak: "break-all" }}>{envConfig.apiUrl}</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Live Backend &amp; Bundle Info</h3>
        </div>
        {error ? (
          <div className="alert alert-error">{error}</div>
        ) : !health ? (
          <p style={{ color: "#64748b" }}>Checking /api/health...</p>
        ) : (
          <div className="popular-list">
            <div className="popular-item">
              <span>Render API Status</span>
              <span className="status-pill Ready">{health.status}</span>
            </div>
            <div className="popular-item">
              <span>MongoDB Atlas State</span>
              <span className="status-pill Ready">{health.database}</span>
            </div>
            <div className="popular-item">
              <span>Bundle Optimization</span>
              <strong>React.lazy + Vite manualChunks</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
