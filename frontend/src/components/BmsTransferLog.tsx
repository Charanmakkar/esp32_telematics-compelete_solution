import { useEffect, useState } from "react";
import { List } from "lucide-react";
import { request } from "../services/api";

type TraceEvent = {
  id: number;
  action: string;
  status: string;
  created_at: string;
  elapsed_ms: number | null;
  gateway_elapsed_ms?: number | null;
  error: string | null;
};

type EventPage = { events: TraceEvent[]; older_before: number | null };

export function BmsTransferLog({ jobId, live }: { jobId: string; live: boolean }) {
  const [cursors, setCursors] = useState<number[]>([]);
  const [snapshot, setSnapshot] = useState<{ cursor?: number; page: EventPage } | null>(null);
  const [error, setError] = useState(false);
  const cursor = cursors[cursors.length - 1];
  const page = snapshot?.cursor === cursor ? snapshot?.page : null;
  const older = page?.older_before;

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const path = `/api/v1/bms/ota/jobs/${encodeURIComponent(jobId)}/events${cursor ? `?before=${cursor}` : ""}`;
    async function refresh() {
      try {
        const result = await request<EventPage>(path, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setSnapshot({ cursor, page: result });
        setError(false);
        if (!live || cursor) return;
      } catch {
        if (controller.signal.aborted) return;
        setError(true);
      }
      timer = setTimeout(refresh, 1000);
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [jobId, live, cursor]);

  return <section className="ob-card ob-log" aria-labelledby="ob-log-heading">
    <div className="ob-card-heading">
      <span className="ob-icon ob-blue"><List size={21} /></span>
      <div><h2 id="ob-log-heading">CAN transfer log</h2><p>{live && !cursor ? "Updating live" : "Recorded exchanges"} · Newest first</p></div>
    </div>
    {error && <p className="ob-message ob-message-error" role="status">Log refresh interrupted. Reconnecting…</p>}
    {page?.events?.length ? <ol className="ob-event-list">{page.events.map((event) =>
      <li key={event.id}>
        <time dateTime={event.created_at}>{new Date(event.created_at).toLocaleTimeString()}</time>
        <div><strong>{event.action}</strong>{event.error && <small>{event.error}</small>}</div>
        <span>
          {event.elapsed_ms != null && <span title="Time from server request to completion or timeout">Total {event.elapsed_ms} ms</span>}
          {event.gateway_elapsed_ms != null && <>
            <br />
            <span title="ESP32 processing time, including time waiting for the BMS">ESP32 {event.gateway_elapsed_ms} ms</span>
          </>}
        </span>
        <span className={`ob-status ob-job-${event.status}`}><span />{event.status === "completed" ? "Completed" : "Failed"}</span>
      </li>)}</ol> : <p>{page ? "Awaiting the first recorded exchange." : "Loading exchanges…"}</p>}
    {(older || cursor) && <nav className="ob-event-nav" aria-label="Exchange log pages">
      {cursor && <button type="button" onClick={() => setCursors([])}>Latest</button>}
      {cursors.length > 1 && <button type="button" onClick={() => setCursors(cursors.slice(0, -1))}>Newer</button>}
      {older && <button type="button" onClick={() => setCursors([...cursors, older])}>Older</button>}
    </nav>}
  </section>;
}
