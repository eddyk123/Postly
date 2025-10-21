import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import "../styles/Admin.css";

export default function AdminShell() {
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <NavLink to="/admin/panel" className="side-link">Dashboard</NavLink>
        <NavLink to="/admin/tasks" className="side-link">Tasks</NavLink>
        <NavLink to="/admin/reviews" className="side-link">Reviews</NavLink>
        <NavLink to="/admin/users" className="side-link">Users</NavLink>
      </aside>
      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  );
}
