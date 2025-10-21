import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../styles/Reviews.css";
import { Link } from "react-router-dom";

const PAGE_SIZE = 5;

export default function ReviewsBrowse() {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState("newest"); // newest | rating
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    setErr("");
    try {
      const params = new URLSearchParams();
      if (userId && /^\d+$/.test(userId.trim())) {
        params.append("user", userId.trim());
      }
      if (sort === "rating") params.append("sort", "rating");
      const url = `http://127.0.0.1:8000/api/reviews/${params.toString() ? "?" + params.toString() : ""}`;
      
      const token = localStorage.getItem("accessToken");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const { data } = await axios.get(url, config);
      setItems(Array.isArray(data) ? data : []);
      setPage(1); 
    } catch (e) {
      setErr("load failed: please confirm that you are logged in and that the backend is running.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []); 

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const avgRating = useMemo(() => {
    if (!items.length) return 0;
    return (items.reduce((s, r) => s + (Number(r.rating) || 0), 0) / items.length).toFixed(1);
  }, [items]);

  return (
    <div className="rev-page">
      <h2 className="rev-title">Browse Reviews</h2>


      <form className="rev-toolbar" onSubmit={(e) => { e.preventDefault(); fetchData(); }}>
        <div className="toolbar-left">
          <label className="label">
            <span>Reviewee User ID</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="optional: enter a user ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </label>

          <label className="label">
            <span>Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="rating">Highest Rating</option>
            </select>
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

      
      </form>

      <div className="rev-grid">

        <aside className="task-card">
          <div className="task-title">Task name, details</div>
          <ul className="task-lines">
            <li /><li /><li /><li />
          </ul>
          <div className="stars-row">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < Math.round(avgRating) ? "star filled" : "star"}>★</span>
            ))}
            <span className="star-label">Avg {avgRating}/5</span>
          </div>
        </aside>

        <section className="reviews-col">
          {err && <div className="alert error">{err}</div>}
          {!loading && !items.length && <div className="empty">No reviews found.</div>}

          <ul className="review-list">
            {paged.map((r) => (
              <li key={r.id} className="review-item">
                <div className="avatar">👤</div>
                <div className="content">
                  <div className="row">
                    <span className="name">{r.reviewer_name}</span>
                    <span className="arrow">→</span>
                    <span className="name">{r.reviewee_name}</span>
                    <span className="time">{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                  <div className="row rating-row">
                    <span className="stars-inline">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={i < Number(r.rating) ? "star filled" : "star"}>★</span>
                      ))}
                    </span>
                  </div>
                  <p className="text">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pager">
            <button className="btn" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              ← Previous page
            </button>
            <Link className="btn secondary" to="/reviews/add">Add Review</Link>
            <button
              className="btn"
              disabled={page * PAGE_SIZE >= items.length}
              onClick={() => setPage((p) => (p * PAGE_SIZE >= items.length ? p : p + 1))}
            >
              Next page →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
