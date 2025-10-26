import React, { useRef } from "react";
import axios from "axios";
import "../styles/TaskForm.css";

function AttachmentInput({ files = [], setFiles, existingFiles = [], setExistingFiles, error }) {
  const fileInputRef = useRef(null);
  const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];

  const handleFileChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const validFiles = selectedFiles.filter(
        (file) => file && allowedTypes.includes(file.type)
      );

      if (validFiles.length < selectedFiles.length) {
        alert("Only JPG, PNG, and PDF files are allowed.");
      }

      setFiles((prev) => [...(prev || []), ...validFiles]);
    }
  };

  const handleClick = () => fileInputRef.current?.click();

  const handleDeleteExisting = async (fileObj) => {
    if (!window.confirm("Are you sure you want to delete this attachment?")) return;

    try {
      const token = localStorage.getItem("accessToken");

      await axios.delete(
        `http://127.0.0.1:8000/api/attachments/${fileObj.id}/delete/`,
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } }
      );

      setExistingFiles((prev) => prev.filter((f) => f.id !== fileObj.id));
    } catch (err) {
      console.error("Failed to delete attachment:", err);
      alert("Failed to delete attachment.");
    }
  };

  const handleDeleteNew = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const isImage = (file) => {
    if (!file) return false;
    if (typeof file === "string") return /\.(jpg|jpeg|png)$/i.test(file);
    if (file.type && typeof file.type === "string") return file.type.startsWith("image/");
    return false;
  };

  const cleanExisting = existingFiles.filter(Boolean);
  const cleanNew = files.filter(Boolean);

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

      <div className="attachments-preview">
        {/* Existing attachments */}
        {cleanExisting.map((fileObj) => (
          <div key={fileObj.id} className="attachment-item">
            {isImage(fileObj.file) ? (
              <img src={fileObj.file} alt={`attachment-${fileObj.id}`} className="attachment-thumbnail" />
            ) : (
              <div className="file-icon">📄</div>
            )}
            <button className="file-delete-btn" onClick={() => handleDeleteExisting(fileObj)}>×</button>
          </div>
        ))}

        {/* New uploaded files */}
        {cleanNew.map((file, index) => (
          <div key={`new-${index}`} className="attachment-item">
            {isImage(file) ? (
              <img src={URL.createObjectURL(file)} alt={file.name} className="attachment-thumbnail" />
            ) : (
              <div className="file-icon">📄</div>
            )}
            <button className="file-delete-btn" onClick={() => handleDeleteNew(index)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AttachmentInput;
