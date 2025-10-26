import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';
import RequestModificationForm from '../components/RequestModificationForm';
import '../styles/ContractDetail.css';

export default function ContractDetail({ contractId }) {
   const { user } = useContext(AuthContext);
   const [contract, setContract] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState('');
   const [isRequesting, setIsRequesting] = useState(false);

   useEffect(() => {
      const fetchContract = async () => {
        if (!contractId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
          const token = localStorage.getItem("accessToken");
          const response = await axios.get(`http://127.0.0.1:8000/api/contracts/${contractId}/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setContract(response.data);
        } catch (err) {
          setError('Failed to load contract. You may not have permission to view this.');
          console.error("Error fetching contract:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchContract();
   }, [contractId]);

   const handleCreateRequest = async (formData) => {
        try {
        const token = localStorage.getItem("accessToken");
        const response = await axios.post(`http://127.0.0.1:8000/api/contracts/${contractId}/requests/`, formData, {
            headers: { Authorization: `Bearer ${token}` },
        });
        setContract(prevContract => ({
            ...prevContract,
            modification_requests: [...prevContract.modification_requests, response.data]
        }));
        setIsRequesting(false); 
        } catch (err) {
        alert(err.response?.data?.detail || 'Failed to submit request.');
        console.error("Error creating request:", err.response?.data || err);
        }
    };

    const handleRequestCancellation = async () => {
        if (!window.confirm("Are you sure you want to request cancellation of this contract?")) {
          return;
        }
        const formData = {
          request_type: 'CANCELLATION',
          reason: 'User requested to cancel the contract.' 
        };
        handleCreateRequest(formData);
      };

    const handleApproveRequest = async (pendingRequest) => {
        if (!pendingRequest) return;
        try {
          const token = localStorage.getItem("accessToken");
          const response = await axios.patch(
            `http://127.0.0.1:8000/api/requests/${pendingRequest.id}/`,
            { status: 'APPROVED' }, 
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setContract(response.data);
        } catch (err) {
          alert('Failed to approve request.');
          console.error("Error approving request:", err.response?.data || err);
        }
    };

    const handleDenyRequest = async (pendingRequest) => {
        if (!pendingRequest) return;
        try {
          const token = localStorage.getItem("accessToken");
          const response = await axios.patch(
            `http://127.0.0.1:8000/api/requests/${pendingRequest.id}/`,
            { status: 'DENIED' }, 
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setContract(response.data);
        } catch (err) {
          alert('Failed to deny request.');
          console.error("Error denying request:", err.response?.data || err);
        }
    };

   if (loading) return <p>Loading contract details...</p>;
   if (error) return <p>{error}</p>;
   if (!contract) return null;

   const pendingRequest = contract.modification_requests?.find(req => req.status === 'PENDING');
   const isMyRequest = pendingRequest?.requested_by.id === user?.id;

   return (
     <div className="contract-detail-view">
       <h2>Contract: {contract.task.title}</h2>

       <div className="contract-section">
         <h4>Scope of Work</h4>
         <p>{contract.task.description}</p>
       </div>

       <div className="parties-grid">
        <div className="contract-section">
            <h4>Agreed Price</h4>
            <p>${contract.agreed_price}</p>
        </div>
        <div className="contract-section">
            <h4>Deadline</h4>
            <span>{contract.task.due_date ? new Date(contract.task.due_date).toLocaleDateString() : 'N/A'}</span>
        </div>
       </div>

       <div className="contract-section">
         <h4>Parties Involved</h4>
         <div className="parties-grid">
            <p><strong>Client:</strong> {contract.poster.username}</p>
            <p><strong>Provider:</strong> {contract.freelancer.username}</p>
         </div>
       </div>

       <div className="contract-section">
          <h4>Contract Status: {contract.status}</h4>
       </div>

        <div className="actions-container">
          {contract.status === 'ACTIVE' ? (
            <div>
              {isRequesting ? (
                <RequestModificationForm
                  onSubmit={handleCreateRequest}
                  onCancel={() => setIsRequesting(false)}
                />
              ) : pendingRequest ? (
                <div className="pending-request">
                  <h4>Pending Request</h4>
                  <p>
                    A '{pendingRequest.request_type}' request is pending, sent by {pendingRequest.requested_by.username}.
                  </p>
                  {!isMyRequest ? (
                    <div>
                      {pendingRequest.proposed_price && <p><strong>New Proposed Price:</strong> ${pendingRequest.proposed_price}</p>}
                      {pendingRequest.proposed_due_date && <p><strong>New Proposed Due Date:</strong> {new Date(pendingRequest.proposed_due_date).toLocaleDateString()}</p>}
                      <p><strong>Reason for change:</strong> {pendingRequest.reason}</p>
                      <div className="action-buttons">
                        <button onClick={() => handleApproveRequest(pendingRequest)} className="approve-btn">Approve</button>
                        <button onClick={() => handleDenyRequest(pendingRequest)} className="deny-btn">Deny</button>
                      </div>
                    </div>
                  ) : (
                    <p>Waiting for the other party to respond.</p>
                  )}
                </div>
              ) : (
                <div>
                  <p>This contract is active.</p>
                  <div className="action-buttons">
                    <button onClick={() => setIsRequesting(true)} className="request-modification-btn">Request Modification</button>
                    <button onClick={handleRequestCancellation} className="request-cancellation-btn">Request Cancellation</button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p>This contract is no longer active and no further actions can be taken.</p>
          )}
        </div>
     </div>
   );
}