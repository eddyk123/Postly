import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Reviews.css";

export default function ReviewsBrowse() {
  const [username, setUsername] = useState("");
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setErr("Please enter a username.");
      return;
    }
    setErr("");
    navigate(`/reviews/user/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="rev-page rev-page--search">
      <h2 className="rev-title rev-title--center">Search Reviews</h2>
      <form className="rev-search-form" onSubmit={onSubmit}>
        <label className="label label--large">
          <span>Username</span>
          <input
            className="rev-search-input"
            type="text"
            placeholder="Enter a username"
            value={username}
            autoComplete="off"
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <button className="btn rev-search-btn" type="submit">
          Search
        </button>
      </form>
      {err && <div className="alert error">{err}</div>}
    </div>
  );
}
