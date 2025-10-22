import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import { AuthContext } from "./AuthContext";
import "../styles/MyTasks.css";

export default function MyTasks() {
  const [myTasks, setMyTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const { loggedIn } = useContext(AuthContext);

  useEffect(() => {
    if (!loggedIn) return;

    const fetchMyTasks = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const response = await axios.get(
          "http://127.0.0.1:8000/api/my-tasks/",
          config
        );
        setMyTasks(response.data);
      } catch (error) {
        console.error("Error fetching user tasks:", error);
      }
    };

    fetchMyTasks();
  }, [loggedIn]);

  const handleTaskSelect = (taskId) => {
    setSelectedTaskId(taskId);
  };

  const handleTaskDeselect = () => {
    setSelectedTaskId(null);
  };

  const handleTaskUpdate = (updatedTask) => {
    const updatedTasks = myTasks.map((task) =>
      task.id === updatedTask.id ? updatedTask : task
    );
    setMyTasks(updatedTasks);
  };

  if (!loggedIn) {
    return <p>Please log in to view your tasks.</p>;
  }

  return (
    <div className="my-tasks-container">
      <div className="task-list-column">
        <div style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
          <h2>My Posted Tasks</h2>
        </div>
        <TaskList tasks={myTasks} onTaskClick={handleTaskSelect} />
      </div>
      <div className="task-detail-column">
        {selectedTaskId ? (
          <TaskDetail
            taskId={selectedTaskId}
            onTaskUpdate={handleTaskUpdate}
            onClose={handleTaskDeselect}
            hideBackButton={true}
          />
        ) : (
          <p>Select a task to see details.</p>
        )}
      </div>
    </div>
  );
}
