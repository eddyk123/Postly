import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../styles/Admin.css";

export default function AdministrationPanel() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const jobs = data?.job_status || { completed: 0, ongoing: 0, pending: 0 };


  useEffect(() => {
    const t = localStorage.getItem("accessToken");
    if (!t) { setErr("Please login as an admin."); setLoading(false); return; }
    (async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const res = await axios.get("http://127.0.0.1:8000/api/admin/summary/", config);
        setData(res.data);
      } catch (e) {
        console.error(e);
        if (e?.response?.status === 403) setErr("Forbidden: admin only.");
        else if (e?.response?.status === 401) setErr("Please login first.");
        else setErr("Failed to load admin summary.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);


  const ratingBars = useMemo(() => {
    if (!data) return [];
    const dist = data.rating_distribution || {};
    const max = Math.max(1, ...Object.values(dist));
    return [1,2,3,4,5].map(r => {
      const v = dist[String(r)] || 0;
      const h = Math.round((v / max) * 120); 
      return { r, v, h };
    });
  }, [data]);

  if (loading) return <div className="admin-wrap"><h2>Administration</h2><div>Loading…</div></div>;
  if (err) return <div className="admin-wrap"><h2>Administration</h2><div className="alert error">{err}</div></div>;

  return (
    <div className="admin-wrap">
      <h2>Administration</h2>

      {/* Top key indicators */}
      <section className="cards">
        <div className="card"><div className="k">Users</div><div className="v">{data?.totals?.users ?? 0}</div></div>
        <div className="card"><div className="k">Reviews</div><div className="v">{data?.totals?.reviews ?? 0}</div></div>
        <div className="card"><div className="k">Approved</div><div className="v">{data?.totals?.approved_reviews ?? 0}</div></div>
        <div className="card warn"><div className="k">Pending</div><div className="v">{data?.totals?.pending_reviews ?? 0}</div></div>
        <div className="card"><div className="k">Avg Rating</div><div className="v">{data?.totals?.avg_rating ?? 0}</div></div>
      </section>

      {/* CSS Bar chart */}
      <section className="panel">
        <div className="panel-title">Rating Distribution</div>
        <div className="bar-chart">
          {ratingBars.map(({ r, v, h }) => (
            <div key={r} className="bar-item">
              <div className="bar" style={{ height: `${h}px` }} title={`${v}`} />
              <div className="bar-x">★{r}</div>
              <div className="bar-v">{v}</div>
            </div>
          ))}
        </div>
      </section>

        <div className="panel">
  <div className="panel-title">Task Distribution</div>

  {/* pie chart */}
      <div className="jobs-pie-wrap">
        <Pie jobs={jobs} />
        <div className="legend">
          <div><span className="dot c-completed" /> Completed: {jobs.completed}</div>
          <div><span className="dot c-ongoing" /> Ongoing: {jobs.ongoing}</div>
          <div><span className="dot c-pending" /> Pending: {jobs.pending}</div>
        </div>
      </div>
    </div>

      {/* Top 5 reviewees (by count) */}
      <section className="panel">
        <div className="panel-title">Top 5 reviewees (by count)</div>
        <div className="table table-reviewees">
          <div className="tr th">
            <div>User</div><div>Email</div><div>Avg Rating</div><div>Count</div>
          </div>
          {(data?.top_reviewees || []).map(u => (
            <div className="tr" key={u.user_id}>
              <div>{u.username || u.user_id}</div>
              <div>{u.email || "-"}</div>
              <div>{u.avg_rating}</div>
              <div>{u.count}</div>
            </div>
          ))}
          {!data?.top_reviewees?.length && <div className="empty">No data</div>}
        </div>
      </section>
    </div>
  );
}


function Pie({ jobs }) {
  const c = Number(jobs.completed || 0);
  const o = Number(jobs.ongoing || 0);
  const p = Number(jobs.pending || 0);
  const total = Math.max(c + o + p, 1);

  const pcC = (c / total) * 100;
  const pcO = (o / total) * 100;
  const bg = `conic-gradient(
    var(--c-completed) 0 ${pcC}%,
    var(--c-ongoing)   ${pcC}% ${pcC + pcO}%,
    var(--c-pending)   ${pcC + pcO}% 100%
  )`;

  return (
    <div className="pie" style={{ background: bg }}>
      <div className="pie-hole"></div>
    </div>
  );
}
