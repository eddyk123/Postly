import React from "react";
import "../styles/ContractCard.css";

export default function ContractCard({ contract, onContractClick, currentUserId }) {
  const { task, poster, freelancer, status } = contract;

  const otherParty = currentUserId === poster.id ? freelancer : poster;
  const role = currentUserId === poster.id ? "Client" : "Provider";

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  return (
    <div className="contract-card" onClick={() => onContractClick(contract.id)}>
      <div className="contract-card-left">
        <div className="avatar">{otherParty.username.charAt(0).toUpperCase()}</div>
        <div className="contract-details">
          <p className="contract-title">{task.title}</p>
          <p className="contract-party">
            {role === 'Client' ? 'Provider' : 'Client'}: {otherParty.username}
          </p>
          <div className="contract-status-container">
            <span className={`status-badge ${getStatusClass(status)}`}>
              {status}
            </span>
          </div>
        </div>
      </div>
      <div className="contract-card-right">
        <p className="contract-price">${contract.agreed_price}</p>
      </div>
    </div>
  );
}
