import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

const BACKEND_URL = "http://127.0.0.1:8000";

export default function EditProfile() {
  const navigate = useNavigate();
  const { loggedIn, token, isLoading } = useContext(AuthContext);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");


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


  useEffect(() => {
    // Don't redirect while auth is still loading
    if (isLoading) return;
    
    // Only redirect if we're sure the user is not logged in (after auth check is complete)
    if (!loggedIn) {
      navigate("/");
    } else if (loggedIn && token) {
      axios
        .get(`${BACKEND_URL}/api/user/`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          // Handle profile photo URL
          const profilePhotoUrl = res.data.profile_photo
            ? `${BACKEND_URL}${res.data.profile_photo}`
            : null;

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
        });
    }
  }, [loggedIn, navigate, token, isLoading]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, profile_photo: files[0] });
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate passwords
    if (formData.password && formData.password !== formData.password_confirm) {
      setErrorMessage("Passwords do not match!");
      return;
    }

    const updateData = new FormData();
    let hasChanges = false;

    // Check for changes and add to FormData
    if (formData.username !== originalData.username) {
      updateData.append('username', formData.username);
      hasChanges = true;
    }

    if (formData.email !== originalData.email) {
      updateData.append('email', formData.email);
      hasChanges = true;
    }

    if (formData.phone_number !== originalData.phone_number) {
      updateData.append('phone_number', formData.phone_number);
      hasChanges = true;
    }

    // Handle profile photo - if it's a File object, it's a new upload
    if (formData.profile_photo instanceof File) {
      updateData.append('profile_photo', formData.profile_photo);
      hasChanges = true;
    }

    // Handle password changes
    if (formData.password) {
      updateData.append('password', formData.password);
      updateData.append('password_confirm', formData.password_confirm);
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
       setErrorMessage(""); // clear any previous error
    
      // Update original data
      const updatedProfilePhotoUrl = response.data.profile_photo ? `${BACKEND_URL}${response.data.profile_photo}` : null;
      setOriginalData({
        ...originalData,
        ...response.data,
        profile_photo: updatedProfilePhotoUrl
      });
    
      // Update formData with new profile photo URL and clear password fields
      setFormData(prev => ({
        ...prev,
        profile_photo: updatedProfilePhotoUrl,
        password: "",
        password_confirm: ""
      }));

      // Clear preview since we now have the actual uploaded photo
      setPreview(null);
    
    } catch (error) {
      console.error("Update failed:", error);
    
      if (error.response && error.response.data) {
        const messages = Object.keys(error.response.data).map(
          key => error.response.data[key][0]
        ).join(", ");
        setErrorMessage(messages);
      } else {
        setErrorMessage("Failed to update profile");
      }
    
      setSuccessMessage(""); // clear success
    }
    
    
  };

  // Show loading state while auth is being checked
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


      <form onSubmit={handleSubmit} className="profile-form">
        <div className="photo-section">
          {preview ? (
            <img src={preview} alt="Preview" className="profile-photo" />
          ) : formData.profile_photo ? (
            <img
              src={formData.profile_photo}
              alt="Profile"
              className="profile-photo"
            />
          ) : (
            <div className="placeholder-photo">No Photo</div>
          )}

          <label htmlFor="profile-photo-input">Change Profile Photo:</label>
          <input 
            id="profile-photo-input"
            type="file" 
            name="profile_photo" 
            accept="image/*"
            onChange={handleChange} 
          />
          {formData.profile_photo instanceof File && (
            <p className="file-info">New photo selected: {formData.profile_photo.name}</p>
          )}
        </div>

        <label>Username: *</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter username"
          required
        />

        <label>Email: *</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
          required
        />

        <label>Phone Number: *</label>
        <input
          type="tel"
          name="phone_number"
          value={formData.phone_number}
          onChange={handleChange}
          placeholder="Enter phone number (10 digits)"
          pattern="[0-9]{10}"
          required
        />

        <hr />

        <label>New Password:</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Leave blank to keep current password"
        />

        <label>Confirm Password:</label>
        <input
          type="password"
          name="password_confirm"
          value={formData.password_confirm}
          onChange={handleChange}
          placeholder="Repeat new password"
        />

        <button type="submit" className="save-btn">
          Save Changes
        </button>
      </form>
    </div>
  );
}
