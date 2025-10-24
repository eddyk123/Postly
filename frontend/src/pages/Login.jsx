import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "./AuthContext";
import LiquidEther from "../components/LiquidEther";
import "../styles/Login.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);
  const [showPasswordInput, setShowPasswordInput] = useState(false); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/login/", formData);
      // Save tokens
      const access = response.data.tokens.access
      const refresh = response.data.tokens.refresh 
      
      // Use the login function from context
      login(access, refresh, response.data);

      setSuccessMessage("Login Successful!");
      setError(null);

      // Then navigate
      navigate("/");
    } catch (error) {
      console.log("Error during Login!", error.response?.data);
      if (error.response && error.response.data) {
    // Handle DRF throttle or general errors
    if (error.response.data.detail) {
      setError(error.response.data.detail);
      setSuccessMessage(null);
    } else {
      Object.keys(error.response.data).forEach((field) => {
        const errorMessages = error.response.data[field];
        if (errorMessages && errorMessages.length > 0) {
          setError(errorMessages[0]);
          setSuccessMessage(null);
        }
      });
    }
  }
    } finally {
      setIsLoading(false);
    }
  };

  return (
  <div className="login-container">
    <div className="login-background">
      
    </div>

    <div className="login-content">
      {error && <p className="error-message">{error}</p>}
      {successMessage && <p className="success-message">{successMessage}</p>}

      <div className="login-form">
        <h2>Login to your account</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type={showPasswordInput ? "text": "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
            />
            <span
                  className="login-password-toggle-icon"
                  onClick={() => setShowPasswordInput((s) => !s)}
                >
                  {showPasswordInput ? <FaEyeSlash /> : <FaEye />}
                </span>
          </div>
          <button type="submit" disabled={isLoading}>
            Login
          </button>
        </form>
      </div>
    </div>
  </div>
);


}
