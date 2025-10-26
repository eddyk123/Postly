import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "../styles/TaskForm.css";

function TagSelect({ formData, setFormData, error }) {
  const [tags, setTags] = useState([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();

  // Fetch tags once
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

  const toggleTag = (tagId) => {
    if (formData.tag_ids.includes(tagId)) {
      setFormData({
        ...formData,
        tag_ids: formData.tag_ids.filter((id) => id !== tagId),
      });
    } else {
      setFormData({
        ...formData,
        tag_ids: [...formData.tag_ids, tagId],
      });
    }
  };

  // Get selected tag names for display
  const selectedTagNames = formData.tag_ids
    .map((id) => tags.find((t) => t.id === id)?.name)
    .filter(Boolean);

  return (
    <div className="tag-select-container" ref={dropdownRef}>
      <label>Tags</label>
      <div className="tag-select-input" onClick={() => setOpen(!open)}>
        {selectedTagNames.length === 0 ? "Select tags" : selectedTagNames.join(", ")}
        <span className="arrow">{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div className="tag-select-dropdown">
          {tags.map((tag) => (
            <div key={tag.id} className="tag-option">
              <input
                type="checkbox"
                checked={formData.tag_ids.includes(tag.id)}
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

export default TagSelect;
