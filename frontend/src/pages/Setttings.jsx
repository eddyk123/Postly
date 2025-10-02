import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "./AuthContext";

export default function Settings() {
  const navigate = useNavigate();
  const { setLoggedIn, setUsername } = useContext(AuthContext);

  const handleDelete = async () => {
    if (!window.confirm("⚠️ Are you sure you want to delete your account? This action cannot be undone.")) {
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");

      await axios.delete("http://127.0.0.1:8000/api/delete-account/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Clear auth state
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
      <button
        onClick={handleDelete}
        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
      >
        Delete Account
      </button>
    </div>
  );
}
