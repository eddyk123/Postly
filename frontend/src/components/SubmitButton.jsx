import React from "react";

function SubmitButton({ submitMessage = "Submit Task" }) {
  return (
    <button type="submit" className="submit-btn">
      {submitMessage}
    </button>
  );
}

export default SubmitButton;
