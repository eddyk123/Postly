import React, { useContext, useState } from "react";
import TaskForm from "../components/TaskForm";
import axios from "axios";
import { AuthContext } from "./AuthContext";

export default function PostTask() {
  const { loggedIn, username } = useContext(AuthContext);
  const [successMessage, setSuccessMessage] = useState(null);

  const handlePostTask = async ({ formData, date, files, locationData }) => {
    const token = localStorage.getItem("accessToken");
    if (!token) throw new Error("Not authenticated");

    const config = { headers: { Authorization: `Bearer ${token}` } };

    const taskRes = await axios.post("http://127.0.0.1:8000/api/tasks/create/", {
      title: formData.title,
      description: formData.description,
      budget: parseFloat(formData.budget),
      due_date: date || null,
      tags: formData.tag,
      location: locationData?.location || null,
      latitude: locationData?.latitude || null,
      longitude: locationData?.longitude || null,
    }, config);

    const taskId = taskRes.data.id;

    if (files.length > 0) {
      for (let f of files) {
        const uploadData = new FormData();
        uploadData.append("task", taskId);
        uploadData.append("file", f);

        await axios.post("http://127.0.0.1:8000/api/attachments/upload/", uploadData, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
      }
    }

    setSuccessMessage(`Task submitted successfully by ${username}!`);
  };

  if (!loggedIn) return <p>You must be logged in to post a task.</p>;

  return (
    <>
      {successMessage && <p className="success-message">{successMessage}</p>}
      <TaskForm
        onSubmit={handlePostTask}
        submitText="Post Task"
        successMessage={successMessage}
      />
    </>
  );
}
