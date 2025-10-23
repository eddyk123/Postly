import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Reviews.css";
import LiquidEther from "../components/LiquidEther";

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
    <div className="reviews-browse-page-container">
      <div className="reviews-browse-background">
        <LiquidEther
          colors={["#004d40", "#00796b", "#004d40"]}
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
        />
      </div>
      <div className="reviews-browse-content">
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
      </div>
    </div>
  );
}
