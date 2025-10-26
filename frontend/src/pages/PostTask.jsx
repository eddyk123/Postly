import React, { useContext, useState } from "react";
import TaskForm from "../components/TaskForm";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import LiquidEther from "../components/LiquidEther";
import "../styles/TaskForm.css";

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
      tag_ids: formData.tag_ids,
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

  return (
    <div className="post-task-page-container">
      <div className="post-task-background">
        <LiquidEther
          colors={["#004d40", "#00796b", "#004d40"]}
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={300}
          autoRampDuration={0.6}
        />
      </div>
      <div className="post-task-content">
        {loggedIn ? (
          <>
            {successMessage && <p className="success-message">{successMessage}</p>}
            <TaskForm
              onSubmit={handlePostTask}
              submitText="Post Task"
              successMessage={successMessage}
            />
          </>
        ) : (
          <div className="login-prompt">
            <h2>Post a Task</h2>
            <p>You must be logged in to post a task.</p>
          </div>
        )}
      </div>
    </div>
  );
}
