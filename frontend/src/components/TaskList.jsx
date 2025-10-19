import React from "react";
import TaskCard from "./TaskCard";

export default function TaskList({ tasks,onTaskClick }) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onTaskClick={onTaskClick}  />
      ))}
    </div>
  );
}
