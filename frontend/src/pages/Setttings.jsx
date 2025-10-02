import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "./AuthContext";

export default function Settings(){
    const navigate = useNavigate()
    const { loggedIn, username, setLoggedIn, setUsername } = useContext(AuthContext);



    return(
    
        <div> 
        <button> Delete </button>
        </div>
    )
  
}