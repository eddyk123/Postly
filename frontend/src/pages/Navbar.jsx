import React, { useState, useContext, useRef, useEffect } from "react";
import { Outlet, Link, NavLink, useLocation } from "react-router-dom";
import "../styles/Navbar.css";
import { AuthContext } from "./AuthContext";
import axios from "axios";


export default function Navbar() {
  const { loggedIn, username, logout, isLoading, isSuperUser } = useContext(AuthContext);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const location = useLocation();

  const navRef = useRef(null);
  const profileRef = useRef(null); 

  useEffect(() => {
    const calculateHeight = () => {
      if (navRef.current) {
        const height = navRef.current.offsetHeight;
        document.documentElement.style.setProperty('--navbar-height', `${height}px`);
      }
    }
    calculateHeight();

    // also on window resize
    window.addEventListener('resize', calculateHeight);
    return () => window.removeEventListener('resize', calculateHeight);
  }, [loggedIn, username, location, isProfileDropdownOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsProfileDropdownOpen(false);
  }, [location]);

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
      // Use the logout function from context
      logout();
      setIsProfileDropdownOpen(false);
    }
  };

  return (
    <>
      <nav ref={navRef}>
        <ul className="nav-left">
          <li>
            <NavLink to="/">Home</NavLink>
          </li>
          <li>
            <NavLink to="/post-task">Post A Task</NavLink>
          </li>
          <li>
            <NavLink to="/tasks">Browse Tasks</NavLink>
          </li>
          <li>
            <NavLink to="/my-tasks">My Tasks</NavLink>
          </li>
          <li>
            <NavLink to="/contracts">My Contracts</NavLink>
          </li>
          <li>
            <NavLink to="/reviews">Reviews</NavLink>
          </li>
            </>
          )}
          {loggedIn && isSuperUser && (
          <li>
            <NavLink to="/admin">Admin</NavLink>
          </li>
<<<<<<< Updated upstream
=======
        )}
          
          
>>>>>>> Stashed changes
        </ul>

        <ul className="nav-right">
          {!isLoading && !loggedIn && (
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

          {!isLoading && loggedIn && (
            <li ref={profileRef} style={{ position: "relative" }}>
            <button onClick={handleProfileClick}>{username} ⌄</button>
            {isProfileDropdownOpen && (
              <div className="profile-dropdown">
                {/* explicitly close instead of toggling */}
                <Link to="/profile" onClick={() => setIsProfileDropdownOpen(false)}>View Profile</Link>
                <Link to="/settings" onClick={() => setIsProfileDropdownOpen(false)}>Settings</Link>
                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </li>
          )}

          {isLoading && (
            <li>
              <span>Loading...</span>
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
