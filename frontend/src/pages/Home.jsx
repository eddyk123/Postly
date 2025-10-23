import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import LiquidEther from "../components/LiquidEther";
import "../styles/Home.css";

export default function Home() {
  const { loggedIn, user } = useContext(AuthContext);

  return (
    <div className="home-container">
      <div className="home-background">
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

      <div className="home-content">
        <h1 className="home-title">
          {loggedIn ? `Welcome, ${user?.username}` : "Welcome to Get Name"}
        </h1>
        <p className="home-subtitle">
          The best place to get your tasks done and find the right people to do them.
        </p>
        <div className="home-buttons">
          {!loggedIn && (
            <Link to="/register" className="home-btn primary">
              Get Started
            </Link>
          )}
          <Link to="/tasks" className="home-btn secondary">
            Browse Tasks
          </Link>
        </div>
      </div>
    </div>
  );
}