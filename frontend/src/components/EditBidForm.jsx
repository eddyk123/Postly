import React, { useState } from "react";
import "../styles/TaskDetail.css";

export default function EditBidForm({ bid, onSave, onCancel, onSetError }) {
  const [price, setPrice] = useState(bid.price);
  const [comment, setComment] = useState(bid.comment);

  const handleSave = () => {
    if (parseFloat(price) <= 0 || !price) {
      onSetError("Price must be a positive number.");
      return;
    }
    if (comment.length > 1000) {
      onSetError("Comment cannot exceed 1000 characters.");
      return;
    }
    onSetError(""); // Clear error on successful validation
    onSave(bid.id, { price, comment });
  };

  return (
    <div className="bid-item-edit">

      <div className="form-group">
        <label>Price ($)</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="edit-bid-input"
        />
      </div>
      <div className="form-group">
        <label>Comment</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength="1000"
          rows="3"
          className="edit-bid-textarea"
        ></textarea>
      </div>
      <div className="edit-bid-actions">
        <button onClick={handleSave} className="edit-btn">Save</button>
        <button onClick={onCancel} className="withdraw-btn">Cancel</button>
      </div>
    </div>
  );
};