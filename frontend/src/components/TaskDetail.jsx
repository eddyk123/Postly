import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../pages/AuthContext";
import "../styles/TaskDetail.css";

const BidForm = ({ taskId, onBidSuccess }) => {
  const [price, setPrice] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (parseFloat(price) <= 0 || !price) {
      setError("Price must be a positive number.");
      return;
    }
    if (comment.length > 1000) {
      setError("Comment cannot exceed 1000 characters.");
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.post(
        `http://127.0.0.1:8000/api/tasks/${taskId}/bids/`,
        { price, comment, task: taskId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onBidSuccess(response.data);
      setPrice("");
      setComment("");
    } catch (err) {
      // Improved error handling to check for specific error response structures
      let errorMessage = "Failed to place bid.";
      if (err.response) {
        if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (err.response.data.price) {
          // Handle field-specific validation errors from Django REST Framework
          errorMessage = `Price: ${err.response.data.price.join(' ')}`;
        } else if (Array.isArray(err.response.data) && err.response.data.length > 0) {
           // Handle non-field errors (like UniqueTogetherValidator from the view/serializer)
          errorMessage = err.response.data[0];
        } else {
           // General object error response
           errorMessage = Object.values(err.response.data).flat().join(" ");
        }
      }
      
      setError(errorMessage);
      console.error("Error placing bid:", JSON.stringify(err.response?.data, null, 2));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bid-form">
      <h4>Make an Offer</h4>
      <div className="form-group">
        <label htmlFor="price">Your Price ($)</label>
        <input
          type="number"
          id="price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="e.g., 50.00"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="comment">Comment</label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment"
          maxLength="1000"
          rows="4"
          required
        ></textarea>
      </div>
      {error && <p className="error-message">{error}</p>}
      <button type="submit" className="submit-bid-btn">Submit Bid</button>
    </form>
  );
};


export default function TaskDetail({ taskId, onBidSuccess, onClose }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Destructuring `user` from AuthContext, assuming it holds the logged-in user's details
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchTask = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("accessToken");
        const response = await axios.get(
          `http://127.0.0.1:8000/api/tasks/${taskId}/`,
          { headers: { Authorization: `Bearer ${token}` } }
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
    // 1. Update the local task state with the new bid
    setTask(prevTask => ({
        ...prevTask,
        // Prepend the new bid to display it immediately at the top of the list
        bids: [newBid, ...prevTask.bids]
    }));
    // 2. Notify the parent component (BrowseTasks) to update its main tasks list
    onBidSuccess(newBid);
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  if (!task) return null;

  // Determine if the current user is the task owner
  const isTaskOwner = user?.id === task.poster.id;

  return (
    <div className="task-detail-view">
      <button onClick={onClose} className="back-button">
        &larr; Back to Map
      </button>
      <div className="task-header">
        <h2>{task.title}</h2>
        <p className="task-budget">Budget: ${task.budget}</p>
      </div>
      <div className="task-body">
        <p>{task.description}</p>
        <p><strong>Location:</strong> {task.location}</p>
        <p><strong>Due Date:</strong> {task.due_date}</p>
        <p><strong>Posted by:</strong> {task.poster.username}</p>
      </div>

      <div className="bids-section">
        <h3>Bids ({task.bids.length})</h3>
        {task.bids.length > 0 ? (
          <ul className="bids-list">
            {task.bids.map((bid) => (
              <li key={bid.id} className="bid-item">
                <p className="bid-price">${bid.price}</p>
                <p className="bid-comment">{bid.comment}</p>
                <p className="bid-meta">
                  by {bid.freelancer.username} on {new Date(bid.created_at).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No bids yet. Be the first to make an offer!</p>
        )}
      </div>

      {/* Show the BidForm only if the user is logged in, is not the task owner, and the task is 'OPEN' */}
      {!isTaskOwner && task.status === 'OPEN' && (
        <BidForm taskId={task.id} onBidSuccess={handleNewBid} />
      )}

      {/* Show a message if bidding is restricted */}
      {isTaskOwner && (
        <p className="info-message">You are the task poster and cannot bid on your own task.</p>
      )}
      {task.status !== 'OPEN' && (
        <p className="info-message">This task is not currently open for bidding (Status: {task.status}).</p>
      )}
    </div>
  );
}