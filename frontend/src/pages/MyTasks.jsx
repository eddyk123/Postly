import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import TaskForm from "../components/TaskForm";
import { AuthContext } from "./AuthContext";
import "../styles/MyTasks.css";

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

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleTaskUpdate = (updatedTask) => {
    const updatedTasks = myTasks.map((task) =>
      task.id === updatedTask.id ? updatedTask : task
    );
    setMyTasks(updatedTasks);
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

  if (!loggedIn) return <p>Please log in to view your tasks.</p>;

  return (
    <div className="my-tasks-container">
      <div className="task-list-column">
        <div style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
          <h2>My Posted Tasks</h2>
        </div>
        <TaskList tasks={myTasks} onTaskClick={handleTaskSelect} />
      </div>
      <div className="task-detail-column">
        {selectedTask ? (
          isEditing ? (
            <TaskForm
              initialData={selectedTask}
              onSubmit={handleFormSubmit}
              submitText="Update Task"
            />
          ) : (
            <>
              <TaskDetail
                taskId={selectedTask.id}
                onTaskUpdate={handleTaskUpdate}
                onClose={handleTaskDeselect}
                hideBackButton={true}
              />

              <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                {/* Edit/Delete only for OPEN tasks */}
                <button
                  onClick={handleEditClick}
                  disabled={selectedTask.status !== "OPEN"}
                >
                  Edit Task
                </button>
                <button
                  onClick={handleDeleteTask}
                  style={{ backgroundColor: "#e74c3c", color: "#fff" }}
                  disabled={selectedTask.status !== "OPEN"}
                >
                  Delete Task
                </button>

                {/* Complete only for ASSIGNED tasks */}
                {selectedTask.status === "ASSIGNED" && (
                  <button
                    onClick={handleCompleteTask}
                    style={{ backgroundColor: "#27ae60", color: "#fff" }}
                  >
                    Complete Task
                  </button>
                )}
              </div>
            </>
          )
        ) : (
          <p>Select a task to see details.</p>
        )}
      </div>
    </div>
  );
}
