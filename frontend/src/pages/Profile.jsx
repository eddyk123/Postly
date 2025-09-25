import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "./AuthContext";


export default function Profile() {
  const navigate = useNavigate()
  const { loggedIn, username, setLoggedIn, setUsername } = useContext(AuthContext);
  
  if (!loggedIn) {
    navigate("/");
    return <p>Access Denied: Please log in.</p>;
  }

 
  return (
    <div>
      <h1>Profile Page</h1>
      <h3>Welcome {username}</h3>
    </div>
  );
}

