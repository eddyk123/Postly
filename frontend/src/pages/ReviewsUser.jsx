import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import "../styles/Reviews.css";

const PAGE_SIZE = 5;

export default function ReviewsUser() {
  const { username } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();

  const sort = searchParams.get("sort") ?? "newest";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErr("");
      try {
        const params = new URLSearchParams();
        params.append("username", username);
        if (sort === "rating") {
          params.append("sort", "rating");
        }
        const token = localStorage.getItem("accessToken");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const { data } = await axios.get(
          `http://127.0.0.1:8000/api/reviews/?${params.toString()}`,
          config
        );
        setItems(Array.isArray(data) ? data : []);
        setPage(1);
      } catch (error) {
        console.error(error);
        if (error?.response?.status === 404) {
          setErr("No reviews found for this user.");
        } else if (error?.response?.status === 401) {
          setErr("Please login first.");
        } else {
          setErr("Failed to load reviews.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [username, sort]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const avgRating = useMemo(() => {
    if (!items.length) return 0;
    return (
      items.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) /
      items.length
    ).toFixed(1);
  }, [items]);

  return (
    <div className="rev-page">
      <h2 className="rev-title">
        Reviews for <span style={{ textTransform: "none" }}>{username}</span>
      </h2>

      <div className="rev-toolbar" style={{ justifyContent: "space-between" }}>
        <div className="toolbar-left">
          <label className="label">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => setSearchParams({ sort: e.target.value })}
            >
              <option value="newest">Newest</option>
              <option value="rating">Highest Rating</option>
            </select>
          </label>
        </div>

        <Link className="btn secondary" to="/reviews">
          Back to search
        </Link>
      </div>

      <div className="rev-grid">
        <aside className="task-card">
          <div className="task-title">Mark</div>
          <ul className="task-lines">
            <li />
            <li />
            <li />
            <li />
          </ul>
          <div className="stars-row">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className={i < Math.round(avgRating) ? "star filled" : "star"}
              >
                ★
              </span>
            ))}
            <span className="star-label">
              Avg {avgRating}/5 ({items.length} review
              {items.length === 1 ? "" : "s"})
            </span>
          </div>
        </aside>

        <section className="reviews-col">
          {err && <div className="alert error">{err}</div>}
          {!loading && !items.length && !err && (
            <div className="empty">No reviews found.</div>
          )}

          {loading ? (
            <div>Loading…</div>
          ) : (
            <ul className="review-list">
              {paged.map((review) => (
                <li key={review.id} className="review-item">
                  <div className="avatar">👤</div>
                  <div className="content">
                    <div className="row">
                      <span className="name">{review.reviewer_name}</span>
                      <span className="arrow">→</span>
                      <span className="name">{review.reviewee_name}</span>
                      <span className="time">
                        {new Date(review.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="row rating-row">
                      <span className="stars-inline">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={
                              i < Number(review.rating) ? "star filled" : "star"
                            }
                          >
                            ★
                          </span>
                        ))}
                      </span>
                    </div>
                    <p className="text">{review.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pager">
            <button
              className="btn"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Previous page
            </button>
            <Link className="btn secondary" to="/reviews/add">
              Add Review
            </Link>
            <button
              className="btn"
              disabled={page * PAGE_SIZE >= items.length}
              onClick={() =>
                setPage((p) =>
                  p * PAGE_SIZE >= items.length ? p : p + 1
                )
              }
            >
              Next page →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
