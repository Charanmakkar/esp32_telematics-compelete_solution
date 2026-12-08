import { useState, type CSSProperties, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Navigate, useLocation } from "react-router-dom";
import { Brand } from "../components/Layout";
import { useAuth } from "../hooks/useAuth";

export function LoginPage() {
  const { user, login, loading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const location = useLocation();
  if (user)
    return (
      <Navigate
        to={
          user.must_change_password ? "/account" : location.state?.from || "/"
        }
        replace
      />
    );
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(username, password);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not sign in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={localStorage.getItem("navsphere-theme") === "light" ? "login-page light" : "login-page"}>
      <section className="login-story" style={{ "--login-image": `url("${import.meta.env.BASE_URL}media/esp32-gateway.webp")` } as CSSProperties}>
        <Brand />
        <div className="login-story-main">
          <h1>Device workspace</h1>
          <p>Monitor live telemetry, inspect CAN traffic, and manage firmware updates for the ESP32 and BMS.</p>
        </div>
      </section>
      <section className="login-form-section">
        <div className="login-form-card">
          <span className="login-lock">
            <LockKeyhole size={25} />
          </span>
          <h2>Welcome to NavSphere</h2>
          <p>Sign in to monitor your devices and explore every signal.</p>
          <form onSubmit={(event) => void submit(event)}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              placeholder="Enter your username"
              maxLength={64}
              autoFocus
            />
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input
                id="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="Enter your password"
                maxLength={256}
              />
              <button
                type="button"
                className="icon-button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button
              className="button primary login-submit"
              disabled={busy || loading}
              type="submit"
            >
              {busy ? "Signing in…" : "Sign in to workspace"}
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="secure-note">
            <ShieldCheck size={15} />
            Secure session · Role-based access
          </div>
          <p className="login-local-note">
            Use the account configured by your administrator. Initial
            development accounts require a password change after sign-in.
          </p>
        </div>
      </section>
    </div>
  );
}
