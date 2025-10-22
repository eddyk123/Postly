import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "../styles/TaskForm.css";

export default function TagSelect({ formData, setFormData, error }) {
  const [tags, setTags] = useState([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/tags/")
      .then((res) => setTags(res.data))
      .catch((err) => console.error("Error fetching tags:", err));
  }, []);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTag = (id) => {
    if (formData.tag.includes(id)) {
      setFormData({
        ...formData,
        tag: formData.tag.filter((t) => t !== id),
      });
    } else {
      setFormData({
        ...formData,
        tag: [...formData.tag, id],
      });
    }
  };

  return (
    <div className="tag-select-container" ref={dropdownRef}>
      <label>Tags</label>
      <div className="tag-select-input" onClick={() => setOpen(!open)}>
        {formData.tag.length === 0
          ? "Select tags"
          : tags
              .filter((t) => formData.tag.includes(t.id))
              .map((t) => t.name)
              .join(", ")}
        <span className="arrow">{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div className="tag-select-dropdown">
          {tags.map((tag) => (
            <div key={tag.id} className="tag-option">
              <input
                type="checkbox"
                checked={formData.tag.includes(tag.id)}
                onChange={() => toggleTag(tag.id)}
              />
              <span>{tag.name}</span>
            </div>
          ))}
        </div>
      )}

      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
