import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import TaskForm from "../components/TaskForm";
import { AuthContext } from "./AuthContext";
import LiquidEther from "../components/LiquidEther";
import "../styles/BrowseTasks.css"; // Reuse base layout + background
import "../styles/MyTasks.css"; // Only for MyTasks-specific styling

export default function MyTasks() {
  const [myTasks, setMyTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const { loggedIn } = useContext(AuthContext);

  useEffect(() => {
    if (!loggedIn) return;

    const fetchMyTasks = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get("http://127.0.0.1:8000/api/my-tasks/", config);
        setMyTasks(response.data);
      } catch (error) {
        console.error("Error fetching user tasks:", error);
      }
    };

    fetchMyTasks();
  }, [loggedIn]);

  const handleTaskSelect = (taskId) => {
    const task = myTasks.find((t) => t.id === taskId);
    setSelectedTask(task);
    setIsEditing(false);
  };

  const handleTaskDeselect = () => {
    setSelectedTask(null);
    setIsEditing(false);
  };

  const handleTaskUpdate = (updatedTask) => {
    setMyTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
    setSelectedTask(updatedTask);
    setIsEditing(false);
  };

  const handleFormSubmit = async ({ formData, date, files, locationData }) => {
    try {
      const token = localStorage.getItem("accessToken");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.put(
        `http://127.0.0.1:8000/api/my-tasks/${selectedTask.id}/`,
        {
          title: formData.title,
          description: formData.description,
          budget: parseFloat(formData.budget),
          due_date: date || null,
          tags: formData.tag,
          location: locationData?.location || null,
          latitude: locationData?.latitude || null,
          longitude: locationData?.longitude || null,
        },
        config
      );

      if (files.length > 0) {
        for (let f of files) {
          const uploadData = new FormData();
          uploadData.append("task", selectedTask.id);
          uploadData.append("file", f);
          await axios.post("http://127.0.0.1:8000/api/attachments/upload/", uploadData, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          });
        }
      }

      handleTaskUpdate(response.data);
    } catch (error) {
      console.error("Error updating task:", error);
      throw error;
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const token = localStorage.getItem("accessToken");
      await axios.delete(
        `http://127.0.0.1:8000/api/my-tasks/${selectedTask.id}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyTasks((prev) => prev.filter((t) => t.id !== selectedTask.id));
      setSelectedTask(null);
      setIsEditing(false);
    } catch (err) {
      console.error("Error deleting task:", err);
      alert("Failed to delete task.");
    }
  };

  const handleCompleteTask = async () => {
    if (!window.confirm("Mark this task as completed?")) return;

    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.patch(
        `http://127.0.0.1:8000/api/my-tasks/${selectedTask.id}/complete/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      handleTaskUpdate(response.data);
    } catch (err) {
      console.error("Error completing task:", err);
      alert("Failed to complete task.");
    }
  };

  return (
    <div className="browse-tasks-page">
      <div className="browse-tasks-container">
        <div className="browse-tasks-background">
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

        <div className="tasks-content-wrapper">
          {loggedIn ? (
          <>
          <div className="task-list-column">
            <div style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
              <h2>My Posted Tasks</h2>
            </div>
            <TaskList tasks={myTasks} onTaskClick={handleTaskSelect} />
          </div>

          <div className="task-detail-column">
            <div className="task-detail-content-wrapper">
              {selectedTask ? (
                isEditing ? (
                  <div className="centered-task-form">
                    <TaskForm
                      initialData={selectedTask}
                      onSubmit={handleFormSubmit}
                      submitText="Update Task"
                    />
                  </div>
                ) : (
                  <div className="my-task-detail-wrapper">
                    <div className="task-detail-scroll">
                      <TaskDetail
                        taskId={selectedTask.id}
                        onTaskUpdate={handleTaskUpdate}
                        onClose={handleTaskDeselect}
                        hideBackButton={true}
                      />
                    </div>

                    <div className="my-task-buttons">
                      <button
                        className="task-edit-btn"
                        onClick={() => setIsEditing(true)}
                        disabled={selectedTask.status !== "OPEN"}
                      >
                        Edit
                      </button>
                      <button
                        className="task-delete-btn"
                        onClick={handleDeleteTask}
                        disabled={selectedTask.status !== "OPEN"}
                      >
                        Delete
                      </button>
                      {selectedTask.status === "ASSIGNED" && (
                        <button
                          className="task-complete-btn"
                          onClick={handleCompleteTask}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                )
              ) : (
                <p className="no-results-message">
                  Select a task to view details.
                </p>
              )}
            </div>
          </div>
          </>
        ) : (
          <div className="login-prompt">
            <h2>My Tasks</h2>
            <p>You must be logged in to view your tasks.</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
