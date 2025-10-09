import React, { useEffect, useState } from "react";
import axios from "axios";

function TagSelect({ formData, handleChange, error }) {
  const [tags, setTags] = useState([]);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/tags/")
      .then((res) => setTags(res.data))
      .catch((err) => console.error("Error fetching tags:", err));
  }, []);

  return (
    <div className="form-group">
      <label htmlFor="tag">Tags</label>
      <select
        id="tag"
        name="tag"
        value={formData.tag}
        onChange={handleChange}
      >
        <option value="">Select a tag</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default TagSelect;
