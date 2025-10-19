import React, { useRef } from "react";

function AttachmentInput({ files, setFiles, error }) {
  const fileInputRef = useRef(null);

  const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];

  const handleFileChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);

      const validFiles = selectedFiles.filter((file) =>
        allowedTypes.includes(file.type)
      );

      if (validFiles.length < selectedFiles.length) {
        alert("Only JPG, PNG, and PDF files are allowed.");
      }

      setFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const isImage = (file) => file.type.startsWith("image/");

  return (
    <div className="form-group">
      <label>Attachments</label>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.pdf"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      <button type="button" className="upload-btn" onClick={handleClick}>
        Choose Files
      </button>

      {error && <p className="field-error">{error}</p>}

      {files && files.length > 0 && (
        <div className="attachments-preview">
          {files.map((file, index) => (
            <div key={index} className="attachment-item">
              {isImage(file) ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="attachment-thumbnail"
                />
              ) : (
                <div className="file-icon">📄</div>
              )}
              <span className="file-name">{file.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AttachmentInput;
