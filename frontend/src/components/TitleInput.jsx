import React from "react";

function TitleInput({ formData, handleChange, error }) {
  return (
    <div className="form-group">
      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        type="text"
        placeholder="Enter task title"
        value={formData.title}
        onChange={handleChange}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default TitleInput;
