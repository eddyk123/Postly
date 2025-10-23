import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import TaskList from "../components/TaskList";
import TaskDetail from "../components/TaskDetail";
import SearchBar from "../components/SearchBar";
import { AuthContext } from "./AuthContext";
import Map from "../components/Map";
import "../styles/BrowseTasks.css";


export default function BrowseTasks(){
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const { loggedIn } = useContext(AuthContext);
  const [noResultsMessage, setNoResultsMessage] = useState("")

  useEffect(() => {

    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        const headers = {};
        if (token){
          headers.Authorization = `Bearer ${token}`;
        }
        // const config = {
        //   headers: {
        //     Authorization: `Bearer ${token}`,
        //   },
        // };
        const response = await axios.get("http://127.0.0.1:8000/api/tasks/", {headers});
        setTasks(response.data);
        setFilteredTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      }
    };

    fetchTasks();
  },[]);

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
    setFilteredTasks(updatedTasks);
    setSelectedTaskId(newBid.task);
  };

  const filterTasks = (searchParams) => {
    let filtered = [...tasks];

    // Keyword search (title and description)
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(keyword) ||
        (task.description && task.description.toLowerCase().includes(keyword))
      );
    }

    // Tag filter removed

    // Budget range filter
    if (searchParams.minBudget) {
      filtered = filtered.filter(task => 
        task.budget >= parseFloat(searchParams.minBudget)
      );
    }
    if (searchParams.maxBudget) {
      filtered = filtered.filter(task => 
        task.budget <= parseFloat(searchParams.maxBudget)
      );
    }

    // Location filter
    if (searchParams.location) {
      const location = searchParams.location.toLowerCase();
      filtered = filtered.filter(task => 
        task.location && task.location.toLowerCase().includes(location)
      );
    }

    // Sort tasks
    switch (searchParams.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case 'budget_high':
        filtered.sort((a, b) => b.budget - a.budget);
        break;
      case 'budget_low':
        filtered.sort((a, b) => a.budget - b.budget);
        break;
      case 'due_date':
        filtered.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
        break;
      default:
        break;
    }

    setFilteredTasks(filtered);
    if (filtered.length === 0) {
      setNoResultsMessage("No tasks found for your search criteria.");
    } else {
      setNoResultsMessage("");
    }
  };

  const handleSearch = (searchParams) => {
    filterTasks(searchParams);

  };

  const handleClearSearch = () => {
    setNoResultsMessage("");
    setFilteredTasks(tasks);
    
  };


  return (
    <div className="browse-tasks-page">
      <div className="search-bar-section">
        <SearchBar onSearch={handleSearch} onClear={handleClearSearch} />
      </div>
      <div className="browse-tasks-container">
        <div className="task-list-column">
        {noResultsMessage && (
          <p className="no-results-message">{noResultsMessage}</p>
        )}
        <TaskList tasks={filteredTasks} onTaskClick={handleTaskSelect} />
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
              <Map tasks={filteredTasks} onTaskClick={handleTaskSelect} />
            )}
          </div>
        </div>
      </div>
    </div>
  );

}