import React, { useState } from "react";
import axios from "axios";

export default function BidForm({ taskId, onBidSuccess }) {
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
      let errorMessage = "Failed to place bid.";
      if (err.response) {
        if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (err.response.data.price) {
          errorMessage = `Price: ${err.response.data.price.join(' ')}`;
        } else if (Array.isArray(err.response.data) && err.response.data.length > 0) {
          errorMessage = err.response.data[0];
        } else {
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
      {error && <p className="bid-form__error">{error}</p>}
      <button type="submit" className="submit-bid-btn">Submit Bid</button>
    </form>
  );
};