import React from "react";

function DeadlineInput({ date, setDate, error }) {
  return (
    <div className="form-group">
      <label htmlFor="deadline">Deadline</label>
      <input
        id="deadline"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default DeadlineInput;
