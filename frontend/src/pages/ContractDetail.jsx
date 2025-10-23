import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from './AuthContext';
import RequestModificationForm from '../components/RequestModificationForm';

export default function ContractDetail() {
   const { id } = useParams(); 
   const { user } = useContext(AuthContext);
   const [contract, setContract] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState('');
   const [isRequesting, setIsRequesting] = useState(false);

   useEffect(() => {
      const fetchContract = async () => {
        try {
          const token = localStorage.getItem("accessToken");
          const response = await axios.get(`http://127.0.0.1:8000/api/contracts/${id}/`, {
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
   }, [id]);

   const handleCreateRequest = async (formData) => {
        try {
        const token = localStorage.getItem("accessToken");
        const response = await axios.post(`http://127.0.0.1:8000/api/contracts/${id}/requests/`, formData, {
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

    const handleApproveRequest = async () => {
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

    const handleDenyRequest = async () => {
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
     <div>
       <h2>Contract for: {contract.task.title}</h2>
       <div>
         <h4>Scope</h4>
         <p>{contract.task.description}</p>
       </div>
       <div>
         <h4>Agreed Price</h4>
         <p>${contract.agreed_price}</p>
       </div>
       <div>
         <h4>Deadline</h4>
         <p>{new Date(contract.task.due_date).toLocaleDateString()}</p>
       </div>

       <hr />
       <div>
         <h4>Parties Involved</h4>
         <p><strong>Client:</strong> {contract.poster.username}</p>
         <p><strong>Provider:</strong> {contract.freelancer.username}</p>
       </div>
       <div>
          <h4>Contract Status: {contract.status}</h4>

          {contract.status === 'ACTIVE' ? (
            <div>
              {isRequesting && (
                <RequestModificationForm
                  onSubmit={handleCreateRequest}
                  onCancel={() => setIsRequesting(false)}
                />
              )}

              {pendingRequest && !isRequesting && (
                <div>
                  <p>
                    A '{pendingRequest.request_type}' request is pending, sent by {pendingRequest.requested_by.username}.
                  </p>
                  {!isMyRequest && (
                    <div>
                      {pendingRequest.proposed_price && <p><strong>New Proposed Price:</strong> ${pendingRequest.proposed_price}</p>}
                      {pendingRequest.proposed_due_date && <p><strong>New Proposed Due Date:</strong> {new Date(pendingRequest.proposed_due_date).toLocaleDateString()}</p>}
                      <p><strong>Reason for change:</strong> {pendingRequest.reason}</p>
                      <button onClick={() => handleApproveRequest(pendingRequest)}>Approve</button>
                      <button onClick={() => handleDenyRequest(pendingRequest)}>Deny</button>
                    </div>
                  )}
                  {isMyRequest && <p>Waiting for the other party to respond.</p>}
                </div>
              )}

              {!pendingRequest && !isRequesting && (
                <div>
                  <p>This contract is active.</p>
                  <button onClick={() => setIsRequesting(true)}>Request Modification</button>
                  <button onClick={handleRequestCancellation}>Request Cancellation</button>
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