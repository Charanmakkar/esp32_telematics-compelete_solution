import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  BatteryCharging,
  BookOpen,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  Cpu,
  History,
  FileCode2,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Network,
  Radio,
  Settings2,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTelemetry } from "../hooks/useTelemetry";
import { documentationUrl } from "../services/api";
import { StatusBadge } from "./StatusBadge";
import { SoftwareVersion } from "./SoftwareVersion";
import { ActivityRecorder, recordInteraction } from "./ActivityRecorder";

const pageNames: Record<string, string> = {
  "/": "Overview",
  "/controls": "Device controls",
  "/can": "CAN data",
  "/bms": "BMS diagnostics",
  "/analytics/battery": "Battery analytics",
  "/ota": "OTA-TMU",
  "/ota-bms": "OTA-BMS",
  "/account": "Account security",
  "/activity": "Activity log",
  "/guide": "Project guide",
  "/system-architecture": "System-Architecture",
};

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Radio size={23} strokeWidth={1.7} />
      </span>
      <div>
        <strong>
          NavSphere<span>®</span>
        </strong>
        {!compact && <small>TELEMETRY INTELLIGENCE</small>}
      </div>
    </div>
  );
}
export function Layout() {
  const { user, logout } = useAuth();
  const { deviceId, devices, selectDevice, connection } =
    useTelemetry();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    closeButton.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);
  const [light, setLight] = useState(
    () => localStorage.getItem("navsphere-theme") === "light",
  );
  const [logoutError, setLogoutError] = useState("");
  const location = useLocation();
  const analytics = location.pathname.startsWith("/analytics/analog-");
  const section = analytics ? "Channel analytics" : pageNames[location.pathname] ?? "Overview";
  function theme() {
    const next = !light;
    setLight(next);
    localStorage.setItem("navsphere-theme", next ? "light" : "dark");
    void recordInteraction("theme_changed", { theme: next ? "light" : "dark" });
  }
  async function signOut() {
    try {
      await logout();
    } catch {
      setLogoutError("Sign out failed. Please retry.");
    }
  }
  return (
    <div className={`app-shell ${light ? "light" : ""}`}>
      <ActivityRecorder />
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside id="workspace-navigation" className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            ref={closeButton}
            className="icon-button mobile-only"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>
        <div className="nav-label">MONITOR</div>
        <nav aria-label="Main navigation" onClick={() => setMobileOpen(false)}>
          <NavLink to="/" end>
            <LayoutDashboard size={18} />
            <span>Overview</span>
            <ChevronRight size={15} />
          </NavLink>
          <NavLink
            to="/analytics/analog-1"
            className={analytics ? "active" : ""}
          >
            <Activity size={18} />
            <span>Channel analytics</span>
          </NavLink>
          <NavLink to="/controls">
            <Settings2 size={18} />
            <span>Device controls</span>
          </NavLink>
          <NavLink to="/can"><Cpu size={18} /><span>CAN data</span></NavLink>
          <NavLink to="/bms"><Activity size={18} /><span>BMS diagnostics</span></NavLink>
        </nav>
        <div className="nav-label">ANALYTICS</div>
        <nav aria-label="Analytics navigation" onClick={() => setMobileOpen(false)}>
          <NavLink to="/analytics/battery"><ChartNoAxesCombined size={18} /><span>Battery analytics</span></NavLink>
        </nav>
        <div className="nav-label">MANAGE</div>
        <nav
          aria-label="Management navigation"
          onClick={() => setMobileOpen(false)}
        >
          <NavLink to="/account">
            <ShieldCheck size={18} />
            <span>Account & security</span>
          </NavLink>
          <NavLink to="/ota"><Radio size={18} /><span>OTA-TMU</span></NavLink>
          <NavLink to="/ota-bms"><BatteryCharging size={18} /><span>OTA-BMS</span></NavLink>
          <NavLink to="/activity"><History size={18} /><span>Activity log</span></NavLink>
          <NavLink to="/guide"><BookOpen size={18} /><span>Project guide</span></NavLink>
          <NavLink to="/system-architecture"><Network size={18} /><span>System-Architecture</span></NavLink>
          <a href={documentationUrl} target="_blank" rel="noreferrer" onClick={() => recordInteraction("api_docs_opened")}>
            <FileCode2 size={18} />
            <span>API documentation</span>
            <ChevronRight size={15} />
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="user-card">
            <span className="avatar">
              {user?.username.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <strong title={user?.username}>{user?.username}</strong>
              <small>
                {user?.role === "admin" ? "Administrator" : "Viewer"}
              </small>
            </div>
            <button
              className="icon-button"
              onClick={() => void signOut()}
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
          {logoutError && (
            <p className="error-text" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              ref={menuButton}
              className="icon-button mobile-only"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="workspace-navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span className="breadcrumb-workspace">Workspace</span>
            <ChevronRight size={13} />
            <strong>{section}</strong>
          </div>
          <div className="topbar-right">
            <StatusBadge
              state={connection === "connected" ? "good" : "warning"}
            >
              {connection === "connected"
                ? "Live stream connected"
                : connection === "connecting"
                  ? "Connecting stream"
                  : "Stream interrupted"}
            </StatusBadge>
            <span className="topbar-divider" />
            <button
              className="icon-button"
              onClick={theme}
              aria-label={light ? "Use dark theme" : "Use light theme"}
            >
              {light ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <span className="topbar-avatar">
              {user?.username[0]?.toUpperCase()}
            </span>
          </div>
        </header>
        <main className="page-content">
          <div className="page-toolbar">
            <div className="toolbar-device">
              <span className="toolbar-label">Selected device</span>
              <label className="device-picker">
                <Cpu size={15} />
                <select
                  aria-label="Select device"
                  value={deviceId}
                  onChange={(event) => selectDevice(event.target.value)}
                >
                  {devices.length ? (
                    devices.map((device) => (
                      <option key={device.device_id} value={device.device_id}>
                        {device.device_id}
                      </option>
                    ))
                  ) : (
                    <option value="ESP32_001">ESP32_001</option>
                  )}
                </select>
                <ChevronDown size={14} />
              </label>
            </div>
            <SoftwareVersion deviceId={deviceId} />
          </div>
          <Outlet context={{ light }} />
        </main>
        <footer className="app-footer">
          <span>
            NavSphere <span className="footer-separator">/</span> {section}
          </span>
          <span>
            All timestamps shown in local time{" "}
            <span className="status-dot online" />
          </span>
        </footer>
      </div>
    </div>
  );
}
