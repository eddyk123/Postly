import React from "react";
import TaskList from "../components/TaskList";
import "../styles/BrowseTasks.css";

const placeholderTasks = [
    {
      id: 1,
      title: "Assemble flat pack wardrobe",
      location: "Camperdown NSW",
      status: "OPEN",
      dueDate: "tomorrow",
      price: 50,
      userAvatarUrl: "",
    },
    {
      id: 2,
      title: "Clean 2 bedroom apartment",
      location: "Newtown NSW",
      status: "ASSIGNED",
      dueDate: "in 3 days",
      price: 120,
      userAvatarUrl: "",
    },
    {
      id: 3,
      title: "Help move a couch",
      location: "Marrickville NSW",
      status: "OPEN",
      dueDate: "today",
      price: 45,
      userAvatarUrl: "",
    },
    {
      id: 4,
      title: "Professional window cleaning",
      location: "Surry Hills NSW",
      status: "OPEN",
      dueDate: "next week",
      price: 250,
      userAvatarUrl: "",
    },
  ];
  


export default function BrowseTasks(){

    return(
        <div className="browse-tasks-container">
            <div className="task-list-column">
                {/*add search and filter components here later */}
                <TaskList tasks={placeholderTasks} />
            </div>

            {/* add map div here */}
        </div>

    );
}