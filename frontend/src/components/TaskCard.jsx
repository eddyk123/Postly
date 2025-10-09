import React from "react";
import "../styles/TaskCard.css";

export default function TaskCard({ task, onTaskClick}) {
  const getStatusClass = (status) => {
    return status.toLowerCase(); // convert them to lower case for css files
  };
  const displayPrice = task.budget;
  const avatarLetter = task.poster?.username.charAt(0).toUpperCase() || "?";

  return (
    <div className="task-card" onClick={() => onTaskClick(task.id)}>
      <div className="task-card-left">
        <div className="avatar">{avatarLetter}</div>
  
        <div className="task-details">
          <p className="task-title">{task.title}</p>
          <p className="task-location">{task.location}</p>
          <div className="task-status-container">
            <span className={`status-badge ${getStatusClass(task.status)}`}>
              {task.status}
            </span>
            <span className="due-date">
              Due {new Date(task.due_date).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
      <div className="task-card-right">
        <p className="task-price">${displayPrice}</p>
      </div>
    </div>
  );
}
