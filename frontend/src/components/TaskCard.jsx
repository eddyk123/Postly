import React from "react";
import "../styles/TaskCard.css";

export default function TaskCard({ task, onTaskClick}) {
  const getStatusClass = (status) => {
    return status.toLowerCase(); // convert them to lower case for css files
  };
  const displayPrice = task.budget || task.price;

  return (
    <div className="task-card" onClick={() => onTaskClick(task.id)}>
      <div className="task-card-left">
        <img src={task.userAvatarUrl} alt="User Avatar" className="avatar" />
        <div className="task-details">
          <p className="task-title">{task.title}</p>
          <p className="task-location">{task.location}</p>
          <div className="task-status-container">
            <span className={`status-badge ${getStatusClass(task.status)}`}>
              {task.status}
            </span>
            <span className="due-date">due {task.dueDate}</span>
          </div>
        </div>
      </div>
      <div className="task-card-right">
        <p className="task-price">${task.price}</p>
      </div>
    </div>
  );
}
