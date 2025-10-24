import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';
import ContractCard from '../components/ContractCard';
import ContractDetail from './ContractDetail';
import LiquidEther from '../components/LiquidEther';
import '../styles/MyContracts.css';

export default function MyContracts() {
   const [contracts, setContracts] = useState([]);
   const [loading, setLoading] = useState(true);
   const [selectedContractId, setSelectedContractId] = useState(null);
   const { user } = useContext(AuthContext);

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

   const handleContractClick = (id) => {
     setSelectedContractId(id);
   };

   if (loading) return <p>Loading contracts...</p>;

   return (
     <div className="my-contracts-page">
        <div className="my-contracts-background">
            <LiquidEther
              colors={["#004d40", "#00796b", "#004d40"]}
              mouseForce={20}
              cursorSize={100}
              isViscous={false}
              viscous={30}
              iterationsViscous={32}
              iterationsPoisson={32}
              resolution={0.5}
              isBounce={false}
              autoDemo={true}
              autoSpeed={0.5}
              autoIntensity={2.2}
              takeoverDuration={0.25}
              autoResumeDelay={300}
              autoRampDuration={0.6}
            />
        </div>
        <div className="my-contracts-container">
            <div className="contract-list-column">
                {contracts.length > 0 ? (
                    contracts.map(contract => (
                        <ContractCard 
                            key={contract.id} 
                            contract={contract} 
                            onContractClick={handleContractClick}
                            currentUserId={user?.id}
                        />
                    ))
                ) : (
                    <p>You do not have any contracts yet.</p>
                )}
            </div>
            <div className="contract-detail-column">
                <div className="contract-detail-content-wrapper">
                    {selectedContractId ? (
                        <ContractDetail contractId={selectedContractId} />
                    ) : (
                        <p className="select-contract-message">Select a contract to see details.</p>
                    )}
                </div>
            </div>
        </div>
     </div>
   );
}
