import React, { useState } from "react";

export default function EditBidForm({ bid, onSave, onCancel }) {
  const [price, setPrice] = useState(bid.price);
  const [comment, setComment] = useState(bid.comment);
  const [error, setError] = useState("");

  const handleSave = () => {
    if (parseFloat(price) <= 0 || !price) {
      setError("Price must be a positive number.");
      return;
    }
    if (comment.length > 1000) {
      setError("Comment cannot exceed 1000 characters.");
      return;
    }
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
      {error && <p className="error-message" style={{marginBottom: '10px'}}>{error}</p>}
      <div className="edit-bid-actions">
        <button onClick={handleSave} className="save-btn">Save</button>
        <button onClick={onCancel} className="cancel-btn">Cancel</button>
      </div>
    </div>
  );
};