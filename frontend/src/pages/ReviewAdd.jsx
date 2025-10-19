import React, { useState } from "react";
import api from "../api";
import "../styles/Reviews.css";

export default function ReviewAdd() {
  const [reviewee, setReviewee] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [role, setRole] = useState("Poster / Freelancer");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!reviewee || !/^\d+$/.test(reviewee.trim())) return setMsg("Reviewee needs to be a valid user ID.");
    if (rating < 1 || rating > 5) return setMsg("Rating must be between 1 and 5.");
    if (!text.trim()) return setMsg("Please write a review.");
    try {
      setBusy(true);
      await api.post("reviews/", { reviewee: Number(reviewee), rating: Number(rating), text });
      setMsg("Review submitted successfully!");
      setText("");
      setRating(0);
    } catch (err) {
        console.error(err.response?.data || err);
      // console.error(err);
      setMsg("Failed to submit review: please confirm you are logged in and the backend is running.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rev-page">
      <h2 className="rev-title">Add review</h2>

      <div className="pill">{role}</div>

      <div className="rev-grid add">
        <aside className="task-card">
          <div className="task-title">Task name, details</div>
          <ul className="task-lines">
            <li /><li /><li /><li />
          </ul>
          <div className="stars-row">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < rating ? "star filled clickable" : "star clickable"}
                    onClick={() => setRating(i + 1)}>★</span>
            ))}
            <span className="star-label">{rating ? `${rating}/5` : "Label"}</span>
          </div>
        </aside>

        <section className="add-col">
          <form className="add-form" onSubmit={submit}>
            <label className="label">
              <span>Reviewee User ID</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter the reviewee's user ID"
                value={reviewee}
                onChange={(e) => setReviewee(e.target.value)}
                required
              />
            </label>

            <label className="label">
              <span>This task...</span>
              <textarea
                placeholder="Write your review (≤500 characters)"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                rows={8}
                required
              />
            </label>

            <button className="btn submit" type="submit" disabled={busy}>
              {busy ? "Submitting..." : "Submit"}
            </button>
            {msg && <div className="alert">{msg}</div>}
          </form>
        </section>
      </div>
    </div>
  );
}
