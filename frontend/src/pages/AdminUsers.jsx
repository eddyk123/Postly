import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Admin.css";

export default function AdminUsers() {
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
        `http://127.0.0.1:8000/api/admin/users/${p.toString() ? "?" + p.toString() : ""}`,
        authConfig()
      );
      setItems(data || []);
    } catch (e) {
      console.error(e);
      setErr("Failed to load users.");
    }
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (u) => {
    const op = u.is_active ? "deactivate" : "activate";
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/admin/users/${u.id}/${op}/`,
        {},
        authConfig()
      );
      load();
    } catch (e) { console.error(e); }
  };

  const forceLogout = async (u) => {
    if (!confirm("Force logout this user?")) return;
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/admin/users/${u.id}/logout/`,
        {},
        authConfig()
      );
      alert("done.");
    } catch (e) { alert("server not support."); }
  };

  const exportCSV = () => {
    const headers = ["id","username","email","is_active","reviews_given","reviews_received"];
    const rows = items.map(u => [u.id, u.username ?? "", u.email ?? "", u.is_active, u.reviews_given, u.reviews_received]);
    const csv = [headers.join(","), ...rows.map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "users.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-wrap">
      <h2>Users management</h2>

      <div className="tool-row">
        <input className="ipt" placeholder="Search by id/username/email" value={q} onChange={e=>setQ(e.target.value)} />
        <button className="admin-btn admin-btn--accent" onClick={load}>Search</button>
        <div style={{flex:1}} />
        <button className="admin-btn admin-btn--accent" onClick={exportCSV}>Export</button>
      </div>

      {err && <div className="alert error">{err}</div>}

      <div className="table table-users">
        <div className="tr th">
          <div>User ID</div><div>Username</div><div>Email</div>
          <div>Given</div><div>Received</div><div>Status</div><div>Actions</div>
        </div>
        {items.map(u => (
          <div className="tr" key={u.id}>
            <div>{u.id}</div>
            <div className="ellipsis">{u.username || "-"}</div>
            {/* 关键：邮箱用等宽/不换行，避免断行/字体把 . 看丢 */}
            <div className="cell-email" title={u.email}>{u.email || "-"}</div>
            <div>{u.reviews_given}</div>
            <div>{u.reviews_received}</div>
            <div>{u.is_active ? "Normal" : "Disabled"}</div>
            <div className="row">
              <button className="admin-btn admin-btn--blue" onClick={()=>toggleActive(u)}>{u.is_active ? "Disable" : "Enable"}</button>
              <button className="admin-btn admin-btn--neutral" onClick={()=>forceLogout(u)}>Logout</button>
            </div>
          </div>
        ))}
        {!items.length && <div className="empty">No users</div>}
      </div>
    </div>
  );
}
