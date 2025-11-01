import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import "../styles/Login.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import loginIllustration from "../assets/undraw_real-time-collaboration_bchs.svg";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);
  const [showPasswordInput, setShowPasswordInput] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);

    try {
      const response = await axios.post("/api/login/", formData, {
        withCredentials: true  // Ensure cookies are sent/received
      });
      
      // Tokens are now stored in httpOnly cookies by the backend
      // Just pass user data to login function
      login(response.data);

      setSuccessMessage("Login Successful!");
      setError(null);

      navigate("/");
    } catch (error) {
      console.log("Error during Login!", error.response?.data);
      if (error.response && error.response.data) {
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
      <div className="login-background"></div>

      <div className="login-content">
        {/* LEFT SIDE */}
        <div className="login-left">
         

          {error && <p className="error-message">{error}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <div className="login-form">
            <h2>Sign in to access Postly</h2>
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
                  type={showPasswordInput ? "text" : "password"}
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
                {isLoading ? "Logging in..." : "Login"}
              </button>
              <div className="login-footer">
              <p>Do not have have an account? <a href="/register" className="register-link">Sign up</a></p>
            </div>
            </form>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="login-image">
          <img src={loginIllustration} alt="Login illustration" />
        </div>
      </div>
    </div>
  );
}
