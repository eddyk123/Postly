import React from "react";

function BudgetInput({ formData, handleChange, error }) {
  return (
    <div className="form-group">
      <label htmlFor="budget">Budget ($)</label>
      <input
        id="budget"
        name="budget"
        type="number"
        placeholder="Enter budget"
        value={formData.budget}
        onChange={handleChange}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default BudgetInput;
