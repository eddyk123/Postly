import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import TitleInput from "../components/TitleInput";
import DescriptionInput from "../components/DescriptionInput";
import TagSelect from "../components/TagSelect";
import DeadlineInput from "../components/DeadlineInput";
import BudgetInput from "../components/BudgetInput";
import AttachmentInput from "../components/AttachmentInput";
import SubmitButton from "../components/SubmitButton";
import LocationInput from "../components/LocationInput";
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

export default function TaskForm() {
  const { loggedIn, username } = useContext(AuthContext);

  const [date, setDate] = useState("");
  const [files, setFiles] = useState([]);
  const [tags, setTags] = useState([]);
  const [locationData, setLocationData] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    tag: [],
    budget: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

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
    if (!loggedIn || isLoading) return;

    if (!validate()) return;

    const token = localStorage.getItem("accessToken");
    if (!token) return;

    setIsLoading(true);
    setSuccessMessage(null);
    setError(null);

    const config = {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    };

    try {
      const data = {
        title: formData.title,
        description: formData.description,
        budget: parseFloat(formData.budget),
        due_date: date || null,
        tags: formData.tag,
        location: locationData ? locationData.location : null,
        latitude: locationData ? locationData.latitude : null,
        longitude: locationData ? locationData.longitude : null,
      };

      const taskRes = await axios.post("http://127.0.0.1:8000/api/tasks/create/", data, config);
      const taskId = taskRes.data.id;

      if (files && files.length > 0) {
        for (let f of files) {
          const uploadData = new FormData();
          uploadData.append("task", taskId);
          uploadData.append("file", f);

          await axios.post(
            "http://127.0.0.1:8000/api/attachments/upload/",
            uploadData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );
        }
      }

      setSuccessMessage(`Task submitted successfully by ${username}!`);
      setFormData({ title: "", description: "", tag: "", budget: "" });
      setDate("");
      setFiles([]);
      setErrors({});
    } catch (err) {
      console.log("Error during Task submission!", err.response?.data);
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.response?.data) {
        const backendErrors = {};
        Object.keys(err.response.data).forEach((field) => {
          if (Array.isArray(err.response.data[field]) && err.response.data[field].length > 0) {
            backendErrors[field] = err.response.data[field][0];
          }
        });
        setErrors((prev) => ({ ...prev, ...backendErrors }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="taskform-container">
      {!loggedIn ? (
        <p className="error-message">You must be logged in to submit a task.</p>
      ) : (
        <>
        {successMessage && <p className="success-message">{successMessage}</p>}

        <div className="taskform-card">
          <h2>Post a Task</h2>

          <form className="taskform" onSubmit={handleSubmit}>
            <TitleInput formData={formData} handleChange={handleChange} error={errors.title} />
            <DescriptionInput formData={formData} handleChange={handleChange} error={errors.description} />
            <TagSelect formData={formData} setFormData={setFormData} error={errors.tag} />
            <DeadlineInput date={date} setDate={setDate} error={errors.date} />
            <BudgetInput formData={formData} handleChange={handleChange} error={errors.budget} />
            <LocationInput onLocationVerified={setLocationData} error={errors.location} />
            <AttachmentInput files={files} setFiles={setFiles} error={errors.file} />

            <SubmitButton disabled={isLoading} />
          </form>
        </div>
         </>
      )}
    </div>
  );
}
