import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../pages/AuthContext";
import "../styles/TaskDetail.css";

import BidForm from "./BidForm";
import EditBidForm from "./EditBidForm";

export default function TaskDetail({ taskId, onBidSuccess, onClose, hideBackButton }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useContext(AuthContext);
  const [editingBidId, setEditingBidId] = useState(null);


  useEffect(() => {
    const fetchTask = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("accessToken");
        const headers = {};
        if (token){
          headers.Authorization = `Bearer ${token}`;
        }
        const response = await axios.get(
          `http://127.0.0.1:8000/api/tasks/${taskId}/`,
          { headers }
        );
        setTask(response.data);
        setError("");
      } catch (err) {
        setError("Failed to load task details.");
        console.error("Error fetching task:", err);
      } finally {
        setLoading(false);
      }
    };

    if (taskId) {
      fetchTask();
    }
  }, [taskId]);

  const handleNewBid = (newBid) => {
    setTask(prevTask => ({
        ...prevTask,
        bids: [newBid, ...prevTask.bids]
    }));
    onBidSuccess(newBid);
  }
  const handleWithdrawBid = async (bidId) => {
    if (!window.confirm("Are you sure you want to withdraw this bid? This action cannot be undone.")) {
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      await axios.delete(`http://127.0.0.1:8000/api/bids/${bidId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTask(prevTask => ({
        ...prevTask,
        bids: prevTask.bids.filter(b => b.id !== bidId)
      }));
    } catch (err) {
      alert("Failed to withdraw bid. It may no longer be open for changes.");
      console.error("Error withdrawing bid:", err.response?.data || err);
    }
  };

  const handleUpdateBid = async (bidId, updatedData) => {
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.patch(`http://127.0.0.1:8000/api/bids/${bidId}/`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTask(prevTask => ({
        ...prevTask,
        bids: prevTask.bids.map(b => b.id === bidId ? response.data : b)
      }));
      setEditingBidId(null); 
    } catch (err) {
      alert("Failed to update bid. Please check your input or the task status.");
      console.error("Error updating bid:", err.response?.data || err);
    }
  };

  const handleAcceptBid = async (bidId) => {
    if (!window.confirm("Are you sure you want to accept this bid? This will form a contract and the task will be assigned.")) {
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.post(`http://127.0.0.1:8000/api/bids/${bidId}/accept/`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTask(prevTask => ({
        ...prevTask,
        status: 'ASSIGNED',
        contract: response.data
      }));

    } catch (err) {
      alert("Failed to accept bid. Please try again.");
      console.error("Error accepting bid:", err.response?.data || err);
    }
  };


  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  if (!task) return null;

  const isTaskOwner = user?.id === task.poster.id;

  return (
    <div className="task-detail-view">
      {!hideBackButton && (
        <button onClick={onClose} className="back-button">
          &larr; Back to Map
        </button>
      )}
      <div className="task-header">
        <h2>{task.title}</h2>
        <p className="task-budget">Budget: ${task.budget}</p>
      </div>
      <div className="task-body">
        <p>{task.description}</p>
        <p><strong>Location:</strong> {task.location || 'Not available'}</p>
        <p><strong>Due Date:</strong> {task.due_date}</p>
        <p><strong>Posted by:</strong> {task.poster.username}</p>
      </div>

      <div className="bids-section">
        <h3>Bids ({task.bids.length})</h3>
        {task.bids.length > 0 ? (
          <ul className="bids-list">
            {task.bids.map((bid) => (
              <li key={bid.id} className="bid-item">
                {editingBidId === bid.id ? (
                  <EditBidForm
                    bid={bid}
                    onSave={handleUpdateBid}
                    onCancel={() => setEditingBidId(null)}
                  />
                ) : (
                  <>
                    <p className="bid-price">${bid.price}</p>
                    <p className="bid-comment">{bid.comment}</p>
                    <p className="bid-meta">
                      by {bid.freelancer.username} on {new Date(bid.created_at).toLocaleDateString()}
                    </p>

                    {user?.id === bid.freelancer.id && task.status === 'OPEN' && (
                      <div className="bid-actions">
                        <button onClick={() => setEditingBidId(bid.id)} className="edit-btn">Edit</button>
                        <button onClick={() => handleWithdrawBid(bid.id)} className="withdraw-btn">Withdraw</button>
                      </div>
                    )}

                    {isTaskOwner && task.status === 'OPEN' && (
                              <button onClick={() => handleAcceptBid(bid.id)} className="accept-btn">Accept Bid</button>
                    )}
                    {task.status === 'ASSIGNED' && task.contract?.accepted_bid === bid.id && (
                      <p className="accepted-bid-indicator">Accepted</p>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No bids have been placed on this task yet.</p>
        )}
      </div>

      {user && !isTaskOwner && task.status === 'OPEN' && (
        <BidForm taskId={task.id} onBidSuccess={handleNewBid} />
      )}

      {isTaskOwner && task.status === 'OPEN' && (
        <p className="info-message">You are the task poster and cannot bid on your own task.</p>
      )}
      {task.status !== 'OPEN' && (
        <p className="info-message">This task is not currently open for bidding (Status: {task.status}).</p>
      )}
    </div>
  );
}