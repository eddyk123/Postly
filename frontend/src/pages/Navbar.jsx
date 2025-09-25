import React, { useState, useContext } from "react";
import { Outlet, Link, NavLink, useLocation } from "react-router-dom";
import "../styles/Navbar.css";
import { AuthContext } from "./AuthContext";
import axios from "axios";

export default function Navbar() {
  const { loggedIn, username, setLoggedIn, setUsername } = useContext(AuthContext);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const location = useLocation();

  const handleProfileClick = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleLogout = async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (accessToken && refreshToken) {
        const config = {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        };
        await axios.post("http://127.0.0.1:8000/api/logout/", { refresh: refreshToken }, config);
      }
    } catch (error) {
      console.error("Failed to logout", error.response?.data || error.message);
    } finally {
      // Always clear tokens locally
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setLoggedIn(false);
      setUsername("");
      setIsProfileDropdownOpen(false);
     
    }
  };

  return (
    <>
      <nav>
        <ul className="nav-left">
          <li>
            <NavLink to="/">Home</NavLink>
          </li>
        </ul>

        <ul className="nav-right">
          {!loggedIn && (
            <>
              <li>
                <NavLink to="/register">Signup</NavLink>
              </li>
              <li>
                <NavLink className="login-button" to="/login">
                  Login
                </NavLink>
              </li>
            </>
          )}

          {loggedIn && (
            <li style={{ position: "relative" }}>
              <button onClick={handleProfileClick}>{username} ⌄</button>
              {isProfileDropdownOpen && (
                <div className="profile-dropdown">
                  <Link to="/profile">View Profile</Link>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </li>
          )}
        </ul>
      </nav>

      
      <main>
        <Outlet />
      </main>
    </>
  );
}
