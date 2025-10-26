import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Admin.css";

export default function AdminReviews() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all"); // all | pending | approved
  const [err, setErr] = useState("");

  const authConfig = () => {
    const token = localStorage.getItem("accessToken");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const load = async () => {
    setErr("");
    try {
      const p = new URLSearchParams();
      if (q) p.append("q", q.trim());
      if (status !== "all") p.append("status", status);

      const { data } = await axios.get(
        `http://127.0.0.1:8000/api/admin/reviews/${p.toString() ? "?" + p.toString() : ""}`,
        authConfig()
      );
      setItems(data || []);
    } catch (e) {
      console.error(e);
      setErr("Failed to load reviews.");
    }
  };

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/admin/reviews/${id}/approve/`,
        {},
        authConfig()
      );
      load();
    } catch (e) { console.error(e); }
  };

  const del = async (id) => {
    if (!confirm("Delete this review?")) return;
    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/reviews/${id}/`,
        authConfig()
      );
      load();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="admin-wrap">
      <h2>Reviews management</h2>

      <div className="tool-row">
        <input className="ipt" placeholder="Search reviewer/reviewee/content"
               value={q} onChange={e => setQ(e.target.value)} />
        <select className="sel" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
        </select>
        <button className="admin-btn admin-btn--accent" onClick={load}>Search</button>
      </div>

      {err && <div className="alert error">{err}</div>}

      <div className="table table-reviews">
        <div className="tr th">
          <div>ID</div><div>Reviewer → Reviewee</div><div>Rating</div><div>Text</div><div>Status</div><div>Actions</div>
        </div>
        {items.map(r => (
          <div className="tr" key={r.id}>
            <div>{r.id}</div>
            <div>{r.reviewer_name} → {r.reviewee_name}</div>
            <div>{r.rating}</div>
            <div className="ellipsis">{r.text}</div>
            <div>{r.is_approved ? "Approved" : "Pending"}</div>
            <div className="row">
              {!r.is_approved && <button className="admin-btn admin-btn--accent" onClick={() => approve(r.id)}>Approve</button>}
              <button className="admin-btn admin-btn--neutral" onClick={() => del(r.id)}>Remove</button>
            </div>
          </div>
        ))}
        {!items.length && <div className="empty">No reviews</div>}
      </div>
    </div>
  );
}
