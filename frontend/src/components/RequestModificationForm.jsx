import React, { useState } from 'react';

export default function RequestModificationForm({ onSubmit, onCancel }) {
   const [proposedPrice, setProposedPrice] = useState('');
   const [proposedDueDate, setProposedDueDate] = useState('');
   const [reason, setReason] = useState('');

   const handleSubmit = (e) => {
      e.preventDefault();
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
       </div>
       <div>
         <label htmlFor="proposedDueDate">New Due Date</label>
         <input
           id="proposedDueDate"
           type="date"
           value={proposedDueDate}
           onChange={(e) => setProposedDueDate(e.target.value)}
         />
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