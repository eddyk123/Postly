
import React, { useEffect, useState, useContext} from "react";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { AuthContext } from "./AuthContext";
import "../styles/Home.css";


export default function Home(){
    const navigate = useNavigate()
    const { loggedIn, user } = useContext(AuthContext);
   
   
    return (

        <div>
            {loggedIn ? (<h2>Welcome, {user?.username}</h2>):
             (<h2> Please Login</h2>)
             }



           
            </div>
    )
}
