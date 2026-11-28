import { useState } from "react";
import { Lock, Mail, User, UtensilsCrossed } from "lucide-react";
import { api } from "../api/client.js";
import { envConfig } from "../config/env.js";

export default function AuthView({ onAuthSuccess, onGuestBrowse }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = isSignup
        ? await api.register(form)
        : await api.login({ email: form.email, password: form.password });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="brand-pill">
          <div className="brand-icon">
            <UtensilsCrossed size={22} />
          </div>
          <span className="brand-name">{envConfig.appName}</span>
        </div>

        <h1>Crafted Flavors, Fresh on Your Table</h1>
        <p>
          Explore our live kitchen menu, customize your order in seconds, and manage dishes seamlessly — powered by MongoDB Atlas, Render, and Vercel.
        </p>

        <div className="feature-grid">
          <div className="feature-item">
            <span className="dot" style={{ background: "#10b981" }} />
            Live Kitchen Menu
          </div>
          <div className="feature-item">
            <span className="dot" style={{ background: "#3b82f6" }} />
            Veg &amp; Chef Specials
          </div>
          <div className="feature-item">
            <span className="dot" style={{ background: "#8b5cf6" }} />
            Instant Table Orders
          </div>
          <div className="feature-item">
            <span className="dot" style={{ background: "#f59e0b" }} />
            Cloud Menu Sync
          </div>
        </div>
      </div>

      <div className="auth-card">
        <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>
        <p className="auth-subtitle">
          {isSignup
            ? `Register to manage ${envConfig.appName} dishes & orders`
            : `Sign in to your ${envConfig.appName} account`}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-wrap">
                <User size={16} />
                <input
                  className="input with-icon"
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrap">
              <Mail size={16} />
              <input
                className="input with-icon"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <Lock size={16} />
              <input
                className="input with-icon"
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Sign In"}
          </button>
        </form>

        <div className="auth-switch">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
          >
            {isSignup ? "Sign in" : "Sign up"}
          </button>
        </div>

        <div className="divider">or</div>

        <button type="button" className="btn btn-outline btn-block" onClick={onGuestBrowse}>
          Browse Menu as Guest
        </button>
      </div>
    </div>
  );
}
