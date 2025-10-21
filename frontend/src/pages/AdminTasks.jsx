import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Admin.css";

export default function AdminTasks() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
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
      const p = new URLSearchParams(); if (q) p.append("q", q);
      const { data } = await axios.get(
        `http://127.0.0.1:8000/api/admin/tasks/${p.toString() ? "?" + p.toString() : ""}`,
        authConfig()
      );
      setItems(Array.isArray(data) ? data : []);
      if (!Array.isArray(data) && data?.detail) setErr(data.detail);
    } catch (e) { console.error(e); setErr("Failed to load tasks."); }
  };

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    await axios.post(
      `http://127.0.0.1:8000/api/admin/tasks/${id}/approve/`,
      {},
      authConfig()
    );
    load();
  };
  const remove = async (id) => {
    if (!confirm("Delete this task?")) return;
    await axios.delete(
      `http://127.0.0.1:8000/api/admin/tasks/${id}/`,
      authConfig()
    );
    load();
  };

  return (
    <div className="admin-wrap">
      <h2>Tasks management</h2>

      <div className="tool-row">
        <input className="ipt" placeholder="Search task title/desc/category" value={q} onChange={e=>setQ(e.target.value)} />
        <button className="btn" onClick={load}>Search</button>
      </div>

      {err && <div className="alert error">{err}</div>}

      <div className="table">
        <div className="tr th">
          <div>Title</div><div>Description</div><div>Category</div><div>Budget</div><div>Status</div><div>Actions</div>
        </div>
        {items.map(j => (
          <div className="tr" key={j.id}>
            <div className="ellipsis">{j.title || "-"}</div>
            <div className="ellipsis">{j.description || "-"}</div>
            <div>{j.category || "-"}</div>
            <div>{j.budget ?? "-"}</div>
            <div>{(j.is_approved ? "Approved" : (j.status || "Pending"))}</div>
            <div className="row">
              <button className="btn" onClick={()=>approve(j.id)}>Approve</button>
              <button className="btn danger" onClick={()=>remove(j.id)}>Remove</button>
            </div>
          </div>
        ))}
        {!items.length && <div className="empty">No tasks</div>}
      </div>
    </div>
  );
}
