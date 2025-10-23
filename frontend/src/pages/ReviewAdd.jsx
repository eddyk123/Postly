import React, { useState } from "react";
import axios from "axios";
import "../styles/Reviews.css";

export default function ReviewAdd() {
  const [revieweeUsername, setRevieweeUsername] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [role, setRole] = useState("Poster / Freelancer");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    const trimmedUsername = revieweeUsername.trim();
    if (!trimmedUsername) {
      setMsg("Reviewee username is required.");
      return;
    }
    if (rating < 1 || rating > 5) {
      setMsg("Rating must be between 1 and 5.");
      return;
    }
    if (!text.trim()) {
      setMsg("Please write a review.");
      return;
    }
    try {
      setBusy(true);
      const token = localStorage.getItem("accessToken");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      await axios.post(
        "http://127.0.0.1:8000/api/reviews/",
        {
          reviewee_username: trimmedUsername,
          rating: Number(rating),
          text,
        },
        config
      );
      setMsg("Review submitted successfully!");
      setText("");
      setRating(0);
      setRevieweeUsername("");
    } catch (err) {
      console.error(err.response?.data || err);
      if (err.response?.data?.reviewee_username) {
        setMsg(err.response.data.reviewee_username);
      } else if (err.response?.data?.reviewee) {
        const message = Array.isArray(err.response.data.reviewee)
          ? err.response.data.reviewee[0]
          : err.response.data.reviewee;
        setMsg(message);
      } else if (err.response?.data?.detail) {
        setMsg(err.response.data.detail);
      } else {
        setMsg(
          "Failed to submit review: please confirm you are logged in and the backend is running."
        );
      }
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
          <div className="task-title">Rating</div>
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
              <span>Reviewee Username</span>
              <input
                type="text"
                placeholder="Enter the reviewee's username"
                value={revieweeUsername}
                onChange={(e) => setRevieweeUsername(e.target.value)}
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
