import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const BACKEND_URL = "http://127.0.0.1:8000";

export default function EditProfile() {
  const navigate = useNavigate();
  const { loggedIn, token, isLoading } = useContext(AuthContext);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {username, setUsername, user, setUser} = useContext(AuthContext);


  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone_number: "",
    profile_photo: null,
    password: "",
    password_confirm: "",
  });
  const [preview, setPreview] = useState(null);
  const [originalData, setOriginalData] = useState({});
  const [showPasswordSection, setShowPasswordSection] = useState(false); 
  const [showPasswordInput, setShowPasswordInput] = useState(false); // for eye icons inside inputs

  useEffect(() => {
    if (isLoading) return;
    if (!loggedIn) {
      navigate("/");
      return;
    }
    if (loggedIn && token) {
      axios
        .get(`${BACKEND_URL}/api/user/`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const profilePhotoUrl = res.data.profile_photo || null;
          setFormData({
            username: res.data.username || "",
            email: res.data.email || "",
            phone_number: res.data.phone_number || "",
            profile_photo: profilePhotoUrl,
            password: "",
            password_confirm: "",
          });
          setOriginalData({
            ...res.data,
            profile_photo: profilePhotoUrl,
          });
        })
        .catch((err) => {
          console.error("Error loading profile:", err);
          setErrorMessage("Error loading profile");
          setTimeout(() => setErrorMessage(""), 3000);
        });
    }
    // cleanup for success/error handled in the places where they are set
  }, [loggedIn, navigate, token, isLoading]);

  // clear messages after shown
  useEffect(() => {
    if (!successMessage) return;
    const t = setTimeout(() => setSuccessMessage(""), 3000);
    return () => clearTimeout(t);
  }, [successMessage]);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(""), 3000);
    return () => clearTimeout(t);
  }, [errorMessage]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files && files.length > 0) {
      setFormData((s) => ({ ...s, profile_photo: files[0] }));
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setFormData((s) => ({ ...s, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password && formData.password !== formData.password_confirm) {
      setErrorMessage("Passwords do not match!");
      return;
    }

    const updateData = new FormData();
    let hasChanges = false;

    if (formData.username !== originalData.username) {
      updateData.append("username", formData.username);
      hasChanges = true;
    }
    if (formData.email !== originalData.email) {
      updateData.append("email", formData.email);
      hasChanges = true;
    }
    if (formData.phone_number !== originalData.phone_number) {
      updateData.append("phone_number", formData.phone_number);
      hasChanges = true;
    }
    if (formData.profile_photo instanceof File) {
      updateData.append("profile_photo", formData.profile_photo);
      hasChanges = true;
    }
    if (formData.password) {
      updateData.append("password", formData.password);
      updateData.append("password_confirm", formData.password_confirm);
      hasChanges = true;
    }

    if (!hasChanges) {
      setErrorMessage("No changes to save.");
      return;
    }

    try {
      const response = await axios.put(`${BACKEND_URL}/api/update/`, updateData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccessMessage("Profile updated successfully!");
      setErrorMessage("");

      const updatedProfilePhotoUrl = response.data.profile_photo || null;

      setOriginalData((prev) => ({
        ...prev,
        ...response.data,
        profile_photo: updatedProfilePhotoUrl,
      }));

      setFormData((prev) => ({
        ...prev,
        profile_photo: updatedProfilePhotoUrl,
        password: "",
        password_confirm: "",
      }));
      setPreview(null);
      setShowPasswordSection(false);
      setUsername(response.data.username);
      setUser((prev) => ({
        ...prev,
        ...response.data,
      }));
    } catch (error) {
      console.error("Update failed:", error);
      if (error.response && error.response.data) {
        const messages = Object.keys(error.response.data)
          .map((key) => error.response.data[key][0])
          .join(", ");
        setErrorMessage(messages);
      } else {
        setErrorMessage("Failed to update profile");
      }
      setSuccessMessage("");
    }
  };

  if (isLoading) {
    return (
      <div className="profile-container">
        <h1>Loading...</h1>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <h1>Edit Profile</h1>

      {successMessage && <p className="success-message">{successMessage}</p>}
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <form onSubmit={handleSubmit} className="profile-form grid-layout">
        {/* Left column: photo */}
        <div className="left-col">
          <div className="photo-section">
            {preview ? (
              <img src={preview} alt="Preview" className="profile-photo" />
            ) : formData.profile_photo ? (
              <img
                src={formData.profile_photo}
                alt=""
                className="profile-photo"
              />
            ) : (
              <div className="placeholder-photo">No Photo</div>
            )}

            <label className="file-label" htmlFor="profile-photo-input">
              Change photo
            </label>
            <input
              id="profile-photo-input"
              className="file-input"
              type="file"
              name="profile_photo"
              accept="image/*"
              onChange={handleChange}
            />
            {formData.profile_photo instanceof File && (
              <p className="file-info">New: {formData.profile_photo.name}</p>
            )}
          </div>
        </div>

        {/* Right column: inputs */}
        <div className="right-col">
          <div className="row two-col">
            <div className="field">
              <label>Username *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Username"
                required
              />
            </div>

            <div className="field">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="field">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="0123456789"
                pattern="[0-9]{10}"
                required
              />
            </div>
          </div>

          <hr />

          <div className="row password-row">
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPasswordSection((s) => !s)}
            >
              {showPasswordSection ? "Hide password fields" : "Change password"}
            </button>
          </div>

          {showPasswordSection && (
          <div className="row two-col">
            {/* New Password */}
            <div className="field password-field">
              <label>New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswordInput ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="New password"
                />
                <span
                  className="password-toggle-icon"
                  onClick={() => setShowPasswordInput((s) => !s)}
                >
                  {showPasswordInput ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="field password-field">
              <label>Confirm</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswordInput ? "text" : "password"}
                  name="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  placeholder="Confirm password"
                />
                <span
                  className="password-toggle-icon"
                  onClick={() => setShowPasswordInput((s) => !s)}
                >
                  {showPasswordInput ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>
          </div>
        )}



          <div className="row">
            <button type="submit" className="save-btn">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
