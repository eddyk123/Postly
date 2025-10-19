import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import { AuthContext } from "./AuthContext";
import "../styles/BrowseTasks.css";

//placeholder for map component
const MapPlaceholder = () => (
  <div style={{ padding: '20px', textAlign: 'center', height: '100%', backgroundColor: '#f0f0f0' }}>
    <h2>Map View</h2>
    <p>(map implementation here)</p>
  </div>
);

export default function BrowseTasks(){
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const { loggedIn } = useContext(AuthContext);

  useEffect(() => {
    if (!loggedIn) return;

    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };
        const response = await axios.get("http://127.0.0.1:8000/api/tasks/", config);
        setTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      }
    };

    fetchTasks();
  }, [loggedIn]);

  const handleTaskSelect = (taskId) => {
    setSelectedTaskId(taskId);
  };

  const handleTaskDeselect = () => {
    setSelectedTaskId(null);
  };

  const handleBidSuccess = (newBid) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === newBid.task) {
        return { ...task, bids: [...task.bids, newBid] };
      }
      return task;
    });
    setTasks(updatedTasks);
    setSelectedTaskId(newBid.task);
  };

  if (!loggedIn) {
    return <p>Please log in to browse tasks.</p>;
  }

  return (
    <div className="browse-tasks-container">

      <div className="task-list-column">
        {/* --- Add Search and Filter components here later --- */}
        <div style={{padding: '10px', borderBottom: '1px solid #ccc'}}>
            <p>Search and Filter Placeholder</p>
        </div>
        <TaskList tasks={tasks} onTaskClick={handleTaskSelect} />
      </div>
      <div className="task-detail-column">
        {selectedTaskId ? (
          <TaskDetail
            taskId={selectedTaskId}
            onBidSuccess={handleBidSuccess}
            onClose={handleTaskDeselect}
          />
        ) : (
          <MapPlaceholder />
        )}
      </div>
    </div>
  );

}