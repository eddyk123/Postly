import React, { useState, useEffect } from "react";
import TitleInput from "../components/TitleInput";
import DescriptionInput from "../components/DescriptionInput";
import TagSelect from "../components/TagSelect";
import DeadlineInput from "../components/DeadlineInput";
import BudgetInput from "../components/BudgetInput";
import AttachmentInput from "../components/AttachmentInput";
import SubmitButton from "../components/SubmitButton";
import LocationInput from "../components/LocationInput";
import axios from "axios";
import "../styles/TaskForm.css";

const ERRORS = {
  title: {
    required: "Title is required",
    length: "Title must be between 5 and 100 characters",
    special: "Title cannot contain special characters",
  },
  budget: "Budget must be greater than 0",
  tag: "Please select a tag",
  date: "Deadline must be today or in the future",
  fileType: "Attachment must be JPG, PNG, or PDF",
  fileSize: "Attachment size cannot exceed 20MB",
};

export default function TaskForm({
  initialData = {},
  onSubmit,
  formHeader = "Post Task",
  submitText = "Submit Task",
}) {
  // Form fields
  const [date, setDate] = useState(initialData.due_date || "");
  const [files, setFiles] = useState([]);
  const [existingFiles, setExistingFiles] = useState(initialData.attachments || []);
  const [tags, setTags] = useState([]);
  const [locationData, setLocationData] = useState(initialData.locationData || {
    location: initialData.location || null,
    latitude: initialData.latitude || null,
    longitude: initialData.longitude || null,
  });

  const [formData, setFormData] = useState({
    title: initialData.title || "",
    description: initialData.description || "",
    tag: initialData.tags
      ? initialData.tags.map((t) => (typeof t === "object" ? t.id : t))
      : [],
    budget: initialData.budget || "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Fetch tags on mount
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/tags/")
      .then((res) => setTags(res.data))
      .catch((err) => console.error("Error fetching tags:", err));
  }, []);

  const getFieldError = (name, value) => {
    switch (name) {
      case "title":
        if (!value.trim()) return ERRORS.title.required;
        if (value.length < 5 || value.length > 100) return ERRORS.title.length;
        if (/[^a-zA-Z0-9\s]/.test(value)) return ERRORS.title.special;
        break;
      case "budget":
        if (isNaN(parseFloat(value)) || parseFloat(value) <= 0) return ERRORS.budget;
        break;
      case "tag":
        if (!value || value.length === 0) return ERRORS.tag;
        break;
      case "date":
        if (value) {
          const selectedDate = new Date(value);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          if (selectedDate < today) return ERRORS.date;
        }
        break;
      case "files":
        if (value && value.length > 0) {
          for (let f of value) {
            const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
            if (!allowedTypes.includes(f.type)) return ERRORS.fileType;
            if (f.size > 20 * 1024 * 1024) return ERRORS.fileSize;
          }
        }
        break;
      default:
        return "";
    }
    return "";
  };

  const validate = () => {
    const newErrors = {};

    Object.entries(formData).forEach(([key, value]) => {
      const err = getFieldError(key, value);
      if (err) newErrors[key] = err;
    });

    const dateError = getFieldError("date", date);
    if (dateError) newErrors.date = dateError;

    const fileError = getFieldError("files", files);
    if (fileError) newErrors.file = fileError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, options, multiple, value } = e.target;

    if (multiple) {
      const selectedValues = Array.from(options)
        .filter((option) => option.selected)
        .map((option) => parseInt(option.value));
      setFormData((prev) => ({ ...prev, [name]: selectedValues }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (!validate()) return;

    setIsLoading(true);

    try {
      await onSubmit({ formData, date, files, existingFiles, locationData });
      // Reset form if creating new task
      if (!initialData.id) {
        setFormData({ title: "", description: "", tag: [], budget: "" });
        setDate("");
        setFiles([]);
        setExistingFiles([]);
        setLocationData({ location: null, latitude: null, longitude: null });
        setErrors({});
      }
    } catch (err) {
      console.error("Error in form submission:", err);
      if (err?.fieldErrors) setErrors(err.fieldErrors);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="taskform-container">
      <div className="taskform-card">
        <h2>{formHeader}</h2>

        <form className="taskform" onSubmit={handleSubmit}>
          <TitleInput formData={formData} handleChange={handleChange} error={errors.title} />
          <DescriptionInput formData={formData} handleChange={handleChange} error={errors.description} />
          <TagSelect formData={formData} setFormData={setFormData} error={errors.tag} tags={tags} />
          <DeadlineInput date={date} setDate={setDate} error={errors.date} />
          <BudgetInput formData={formData} handleChange={handleChange} error={errors.budget} />

          {/* Pass initialVerifiedLocation for editing */}
          <LocationInput
            onLocationVerified={setLocationData}
            error={errors.location}
            initialVerifiedLocation={
                locationData?.location ? locationData : null
            }
          />

          <AttachmentInput
            files={files}
            setFiles={setFiles}
            existingFiles={existingFiles}
            setExistingFiles={setExistingFiles}
            error={errors.file}
          />

          <SubmitButton disabled={isLoading} submitMessage={submitText} />
        </form>
      </div>
    </div>
  );
}
