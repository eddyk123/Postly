import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function MyContracts() {
   const [contracts, setContracts] = useState([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      const fetchContracts = async () => {
        try {
          const token = localStorage.getItem("accessToken");
          const response = await axios.get("http://127.0.0.1:8000/api/contracts/", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setContracts(response.data);
        } catch (error) {
          console.error("Error fetching contracts:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchContracts();
   }, []);

   if (loading) return <p>Loading contracts...</p>;

   return (
     <div>
       <h2>My Contracts</h2>
       {contracts.length > 0 ? (
         <ul>
           {contracts.map(contract => (
             <li key={contract.id}>
               <Link to={`/contracts/${contract.id}`}>
                 Contract for: {contract.task.title}
               </Link>
             </li>
           ))}
         </ul>
       ) : (
         <p>You do not have any contracts yet.</p>
       )}
     </div>
   );
}