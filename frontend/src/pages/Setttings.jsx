import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import "../styles/Settings.css";

export default function Settings() {
  const navigate = useNavigate();
  const { isLoading, loggedIn, setLoggedIn, setUsername,username, user } = useContext(AuthContext);

  useEffect(() => {
    if (isLoading) return;
    if (!loggedIn) {
      navigate("/");
    }
  }, [loggedIn, isLoading, navigate]);

  const handleDelete = async () => {
    if (!window.confirm("⚠️ Are you sure you want to delete your account? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem("accessToken");

      await axios.delete("http://127.0.0.1:8000/api/delete-account/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setLoggedIn(false);
      setUsername("");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      navigate("/login");
    } catch (error) {
      console.error("Error deleting account:", error.response?.data || error.message);
      alert("Failed to delete account. Please try again.");
    }
  };

  return (
    <div>
    <div className="account-background"></div> 
    <div className="settings-container">
      
      <h1>Account Settings</h1>

      {/* Profile Info */}
      <div className="card">
        <h2>Profile Information</h2>
        <p><strong>Username:</strong> {username || "Loading..."}</p>
        <p><strong>Email:</strong> {user?.email || "Loading..."}</p>
        <p><strong>Phone:</strong> {user?.phone_number || "Not set"}</p>
      </div>

      <div className="card">
        <h2>Password</h2>
        <p>Password Management: <a href="/profile" className="change-password">Go change password</a></p>
     
      </div>

      <div className="card">
        <h2>Help & Support</h2>
        <p>Need assistance? We're here to help!</p>
        <p>Knowledge Base / FAQ: <em>Placeholder link to a dedicated support page.</em></p>
        <p>Contact Us: <em>postly@gmail.com</em></p>
       
      </div>

     
      {/* Danger Zone */}
      <div className="card danger-zone">
        <h2>Account Deletion</h2>
        <p>Deleting your account is permanent and cannot be undone.</p>
        <button onClick={handleDelete} className="delete-button">Delete Account</button>
      </div>
    </div>
    </div>
  );
}
