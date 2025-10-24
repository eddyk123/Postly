import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import SearchBar from "../components/SearchBar";
import { AuthContext } from "./AuthContext";
import Map from "../components/Map";
import LiquidEther from "../components/LiquidEther";
import "../styles/BrowseTasks.css";

export default function BrowseTasks() {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const { loggedIn } = useContext(AuthContext);
  const [noResultsMessage, setNoResultsMessage] = useState("");

  const fetchTasks = async (searchParams = {}) => {
    try {
      const token = localStorage.getItem("accessToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get("http://127.0.0.1:8000/api/tasks/", { headers, params: searchParams });
      setTasks(response.data);
      if (response.data.length === 0) {
        setNoResultsMessage("No tasks found for your search criteria.");
      } else {
        setNoResultsMessage("");
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setNoResultsMessage("Failed to fetch tasks.");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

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

  const handleSearch = (searchParams) => {
    fetchTasks(searchParams);
  };

  const handleClearSearch = () => {
    fetchTasks();
  };

  return (
    <div className="browse-tasks-page">
      <div className="search-bar-section">
        <SearchBar onSearch={handleSearch} onClear={handleClearSearch} />
      </div>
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
          <div className="task-list-column">
            {noResultsMessage && (
              <p className="no-results-message">{noResultsMessage}</p>
            )}
            <TaskList tasks={tasks} onTaskClick={handleTaskSelect} />
          </div>
          <div className="task-detail-column">
            <div className="task-detail-content-wrapper">
              {selectedTaskId ? (
                <TaskDetail
                  taskId={selectedTaskId}
                  onBidSuccess={handleBidSuccess}
                  onClose={handleTaskDeselect}
                />
              ) : (
                <Map tasks={tasks} onTaskClick={handleTaskSelect} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
