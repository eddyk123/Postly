import React from "react";

function DescriptionInput({ formData, handleChange, error }) {
  return (
    <div className="form-group">
      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        placeholder="Enter task details"
        rows={4}
        value={formData.description}
        onChange={handleChange}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default DescriptionInput;
