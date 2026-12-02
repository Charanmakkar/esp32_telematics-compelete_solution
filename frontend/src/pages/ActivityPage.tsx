import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Filter, History, RefreshCw, UserRound } from "lucide-react";
import { WorkspaceHero } from "../components/WorkspaceHero";
import { useAuth } from "../hooks/useAuth";
import { recordInteraction, type ActivityFeed } from "../services/activity";
import { request } from "../services/api";
import "../styles/activity.css";

const categories = ["Account", "Dashboard", "Controls", "CAN", "ESP32 OTA", "BMS"];
const fieldNames: Record<string, string> = {
  device_id: "Device", job_id: "Job", command_id: "Command ID", http_status: "HTTP status",
  entry_id: "Diagnostic", size: "Bytes", ecu: "ECU", key: "Output", page: "Page",
  range_ms: "Range (ms)", can_id: "CAN ID", transferred_bytes: "Acknowledged bytes",
  upload_bytes: "Upload bytes", points: "Exported points",
};

function readable(value: string) {
  return value.replaceAll("_", " ").replace(/^./, (char) => char.toUpperCase());
}

export function ActivityPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const [username, setUsername] = useState("");
  const [actor, setActor] = useState("");
  const [category, setCategory] = useState("");
  const [cursors, setCursors] = useState<string[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [feed, setFeed] = useState<ActivityFeed | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const cursor = cursors.at(-1);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: "40" });
    if (admin && actor) params.set("actor", actor);
    if (category) params.set("category", category);
    if (cursor) params.set("cursor", cursor);
    setLoading(true);
    setError("");
    setFeed(null);
    request<ActivityFeed>("/api/v1/activity?" + params, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setFeed(data); })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [actor, admin, category, cursor, refresh, user?.username]);

  function applyActor(event: FormEvent) {
    event.preventDefault();
    recordInteraction("search_applied");
    setActor(username.trim());
    setCursors([]);
  }

  function reload() {
    recordInteraction("refresh_view");
    setRefresh((value) => value + 1);
  }

  return <div className="activity-page">
    <WorkspaceHero icon={History} art="network" title="Activity log"
      description={admin ? "Review account activity, device commands and firmware updates across the workspace."
        : "Review your dashboard activity, device commands and firmware updates."} />
    <section className="panel activity-panel" aria-labelledby="activity-heading">
      <div className="activity-heading">
        <div><History size={20} aria-hidden="true" /><h2 id="activity-heading">Event history</h2></div>
        <button className="button secondary small" disabled={loading} onClick={reload}>
          <RefreshCw size={15} />Refresh
        </button>
      </div>
      <form className="activity-filters" onSubmit={applyActor}>
        <label>Category<select value={category} onChange={(event) => {
          recordInteraction("search_applied");
          setCategory(event.target.value);
          setCursors([]);
        }}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        {admin && <><label>Username<input type="search" placeholder="All users" maxLength={64}
          value={username} onChange={(event) => setUsername(event.target.value)} /></label>
          <button className="button secondary small" type="submit"><Filter size={14} />Apply</button></>}
      </form>
      {loading ? <p className="activity-message" role="status">Loading activity…</p>
        : error ? <div className="activity-message" role="alert">{error} <button className="button secondary small" onClick={reload}>Retry</button></div>
        : !feed?.events.length ? <p className="activity-message" role="status">No activity matches this view.</p>
        : <div className="activity-table-wrap"><table className="activity-table">
          <caption className="sr-only">User activity, newest first. Times are local.</caption>
          <thead><tr><th>Time (local)</th><th>User</th><th>Action</th><th>Status</th><th>Details</th></tr></thead>
          <tbody>{feed.events.map((event) => {
            const fields = Object.entries(event.details);
            const target = event.details.filename ?? event.details.page ?? event.details.device_id ?? fields[0]?.[1];
            const time = new Date(event.created_at);
            return <tr key={event.id}>
              <td><time dateTime={event.created_at} title={time.toISOString()}>{time.toLocaleDateString()}<small>{time.toLocaleTimeString()}</small></time></td>
              <td><span className="activity-actor"><UserRound aria-hidden="true" size={14} />{event.actor}</span></td>
              <td><strong>{event.label}</strong><small>{event.category}</small></td>
              <td><span className="activity-status" data-status={event.status}>{readable(event.status)}</span></td>
              <td>{fields.length ? <details><summary aria-label={"Show details for " + event.label}>{String(target)}</summary>
                <dl>{fields.map(([key, value]) => <div key={key}>
                  <dt>{fieldNames[key] || readable(key)}</dt><dd>{String(value)}</dd>
                </div>)}</dl>
              </details> : <span aria-label="No additional details">—</span>}</td>
            </tr>;
          })}</tbody>
        </table></div>}
      <div className="activity-pager"><span>Page {cursors.length + 1}</span>
        <button className="button secondary small" disabled={loading || !cursors.length}
          onClick={() => { recordInteraction("list_page"); setCursors((items) => items.slice(0, -1)); }}>
          <ChevronLeft size={15} />Newer</button>
        <button className="button secondary small" disabled={loading || !feed?.next_cursor}
          onClick={() => { if (feed?.next_cursor) { recordInteraction("list_page"); setCursors([...cursors, feed.next_cursor]); } }}>
          Older<ChevronRight size={15} /></button>
      </div>
    </section>
  </div>;
}
