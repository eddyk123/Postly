import React, { useState } from 'react';

const ERRORS = {
  date: "The date cannot be in the past.",
  budget: "The budget must be a positive number.",
};

export default function RequestModificationForm({ onSubmit, onCancel }) {
   const [proposedPrice, setProposedPrice] = useState('');
   const [proposedDueDate, setProposedDueDate] = useState('');
   const [reason, setReason] = useState('');
   const [errors, setErrors] = useState({});

   const validate = () => {
    const newErrors = {};
    if (proposedDueDate) {
      const selectedDate = new Date(proposedDueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.date = ERRORS.date;
      }
    }
    if (proposedPrice) {
      if (isNaN(parseFloat(proposedPrice)) || parseFloat(proposedPrice) <= 0) {
        newErrors.budget = ERRORS.budget;
      }
    }
    return newErrors;
  };

   const handleSubmit = (e) => {
      e.preventDefault();
      const newErrors = validate();
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      const formData = {
        request_type: 'MODIFICATION',
        proposed_price: proposedPrice || null,
        proposed_due_date: proposedDueDate || null,
        reason: reason,
      };
      onSubmit(formData);
   };

   return (
     <form onSubmit={handleSubmit}>
       <h4>Request a Modification</h4>
       <p>Leave fields blank to keep them unchanged.</p>
       <div>
         <label htmlFor="proposedPrice">New Price ($)</label>
         <input
           id="proposedPrice"
           type="number"
           step="0.01"
           value={proposedPrice}
           onChange={(e) => setProposedPrice(e.target.value)}
         />
         {errors.budget && <p style={{ color: 'red' }}>{errors.budget}</p>}
       </div>
       <div>
         <label htmlFor="proposedDueDate">New Due Date</label>
         <input
           id="proposedDueDate"
           type="date"
           value={proposedDueDate}
           onChange={(e) => setProposedDueDate(e.target.value)}
         />
         {errors.date && <p style={{ color: 'red' }}>{errors.date}</p>}
       </div>
       <div>
         <label htmlFor="reason">Reason for Request</label>
         <textarea
           id="reason"
           value={reason}
           onChange={(e) => setReason(e.target.value)}
           required
         />
       </div>
       <div>
         <button type="submit">Submit Request</button>
         <button type="button" onClick={onCancel}>Cancel</button>
       </div>
     </form>
   );
}