import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import LiquidEther from "../components/LiquidEther";
import "../styles/Register.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password1: "",
    password2: "",
  });
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);

  const [showPasswordInput, setShowPasswordInput] = useState(false); // for eye icons inside inputs

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/register/", formData);
      console.log("Success!", response.data);
      setSuccessMessage("Registration Successful!");
      setError(null);

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      console.log("Error during registration!", error.response?.data);
      if (error.response && error.response.data) {
        Object.keys(error.response.data).forEach((field) => {
          const errorMessages = error.response.data[field];
          if (errorMessages && errorMessages.length > 0) {
            setError(errorMessages[0]);
            setSuccessMessage(null);
          }
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-background"></div>

      <div className="register-content">
        <div className="register-form">
          <h1 className="register-title">Join Postly!</h1>
          <p className="register-subtitle">Create your account and start getting tasks done</p>
          
          {error && <div className="error-message">{error}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}

          <form onSubmit={handleSubmit} className="register-form-fields">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                name="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password1">Password</label>
              <input
                id="password1"
                type={showPasswordInput ? "text": "password"}
                name="password1"
                value={formData.password1}
                onChange={(e) => setFormData({ ...formData, password1: e.target.value })}
                placeholder="Create a password"
                required
              />
              <span
                  className="register-password-toggle-icon"
                  onClick={() => setShowPasswordInput((s) => !s)}
                >
                  {showPasswordInput ? <FaEyeSlash /> : <FaEye />}
                </span>
            </div>

            <div className="form-group">
              <label htmlFor="password2">Confirm Password</label>
              <input
                id="password2"
                type={showPasswordInput ? "text": "password"}
                name="password2"
                value={formData.password2}
                onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
                placeholder="Confirm your password"
                required
              />
              <span
                  className="register-password-toggle-icon"
                  onClick={() => setShowPasswordInput((s) => !s)}
                >
                  {showPasswordInput ? <FaEyeSlash /> : <FaEye />}
                </span>
            </div>

            <button type="submit" className="register-btn" disabled={isLoading}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="register-footer">
            <p>Already have an account? <a href="/login" className="login-link">Log in</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
