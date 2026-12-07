
import TaskCard from "../components/TaskCard";
import { useState, useRef } from "react";
import "../css/TasksPage.css";
import type { Task } from "../types/task";
import type { Project } from "../types/project";
import type { Dispatch, SetStateAction } from "react";
import { useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";

interface TasksPageProps {
  projectList: Project[];
  taskList: Task[];
  setTaskList: Dispatch<SetStateAction<Task[]>>;
}

function TasksPage({
  projectList,
  taskList,
  setTaskList,
}: TasksPageProps) {
  const location = useLocation();

  // Project filter and search state
  const [selectedProjectId, setSelectedProjectId] =
    useState<number | "all">("all");

  const [searchQuery, setSearchQuery] = useState("");

  // Reference to restore input focus after clearing the search
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Open the creation form when navigated from Dashboard Quick Actions
  const [showCreateTaskForm, setShowCreateTaskForm] =
    useState<boolean>(location.state?.openCreateForm === true);

  // Controlled task form state
  const [taskTitle, setTaskTitle] = useState<string>("");

  const [taskDescription, setTaskDescription] =
    useState<string>("");

  const [taskProjectId, setTaskProjectId] =
    useState<number | "">("");

  const [taskStatus, setTaskStatus] =
    useState<Task["status"]>("To Do");

  const [taskPriority, setTaskPriority] =
    useState<Task["priority"]>("Medium");

  // A non-null ID indicates that an existing task is being edited
  const [taskEditingId, setTaskEditingId] =
    useState<number | null>(null);

  // Normalize the query for case-insensitive searching
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Combine project filtering with title and description searching
  const filteredTasks = taskList.filter((task) => {
    const matchesProject =
      selectedProjectId === "all" ||
      task.projectId === selectedProjectId;

    const matchesSearch =
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.description.toLowerCase().includes(normalizedQuery);

    // A task must satisfy both filtering conditions
    return matchesProject && matchesSearch;
  });

  // Determine the appropriate message when no tasks are displayed
  function getEmptyStateMessage() {
    if (taskList.length === 0) {
      return "No tasks yet. Create your first task.";
    }

    if (normalizedQuery !== "") {
      return `No tasks match "${searchQuery.trim()}".`;
    }

    return "No tasks found for this project.";
  }

  // Clear only the search without resetting the selected project
  function handleClearSearch() {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }

  // Update the status of an existing task
  function handleTaskStatusChange(
    id: number,
    newStatus: Task["status"]
  ) {
    setTaskList((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, status: newStatus }
          : task
      )
    );
  }

  // Update the priority of an existing task
  function handleTaskPriorityChange(
    id: number,
    newPriority: Task["priority"]
  ) {
    setTaskList((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, priority: newPriority }
          : task
      )
    );
  }

  // Handle both task creation and editing
  function handleCreateTask(
    e: React.SubmitEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const trimmedTitle = taskTitle.trim();

    // Validate required form fields
    if (!trimmedTitle) {
      alert("Task title is required");
      return;
    }

    if (taskProjectId === "") {
      alert("Please select a project");
      return;
    }

    if (taskEditingId !== null) {
      // Update the existing task while preserving its ID and creation date
      setTaskList((prev) =>
        prev.map((task) =>
          task.id === taskEditingId
            ? {
                ...task,
                projectId: taskProjectId,
                title: trimmedTitle,
                description: taskDescription.trim(),
                status: taskStatus,
                priority: taskPriority,
              }
            : task
        )
      );
    } else {
      // Create a new task with a unique ID
      const newTask: Task = {
        id: Math.max(0, ...taskList.map((task) => task.id)) + 1,
        projectId: taskProjectId,
        title: trimmedTitle,
        description: taskDescription.trim(),
        status: taskStatus,
        priority: taskPriority,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      // Add the new task without mutating the existing array
      setTaskList((prev) => [...prev, newTask]);
    }

    // Reset and close the form after successful submission
    resetTaskForm();
    setShowCreateTaskForm(false);
  }

  // Restore the task form to its initial values
  function resetTaskForm() {
    setTaskTitle("");
    setTaskDescription("");
    setTaskProjectId("");
    setTaskPriority("Medium");
    setTaskStatus("To Do");
    setTaskEditingId(null);
  }

  // Delete a task after user confirmation
  function handleDeleteTask(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
      return;
    }

    setTaskList((prev) =>
      prev.filter((task) => task.id !== id)
    );

    // Reset the search when the last remaining task is deleted
    if (taskList.length === 1) {
      setSearchQuery("");
    }

    // Close the editing form if the task being edited is deleted
    if (taskEditingId === id) {
      resetTaskForm();
      setShowCreateTaskForm(false);
    }
  }

  // Populate the form with the selected task's existing values
  function handleEditTask(id: number) {
    const taskToEdit = taskList.find(
      (task) => task.id === id
    );

    if (!taskToEdit) return;

    setTaskEditingId(id);
    setTaskTitle(taskToEdit.title);
    setTaskPriority(taskToEdit.priority);
    setTaskDescription(taskToEdit.description);
    setTaskStatus(taskToEdit.status);
    setTaskProjectId(taskToEdit.projectId);
    setShowCreateTaskForm(true);
  }

  return (
    <main className="tasks-page">
      <h1>Tasks</h1>

      {/* Filter tasks by their associated project */}
      <div className="tasks-filter">
        <label htmlFor="selectedProjectId">
          Filter by Project
        </label>

        <select
          name="project"
          id="selectedProjectId"
          value={selectedProjectId}
          onChange={(e) => {
            const value = e.target.value;

            setSelectedProjectId(
              value === "all" ? "all" : Number(value)
            );
          }}
        >
          <option value="all">All Projects</option>

          {projectList.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Toggle the task creation form */}
      <button
        type="button"
        className="new-task-btn"
        onClick={() => {
          resetTaskForm();
          setShowCreateTaskForm((prev) => !prev);
        }}
      >
        {showCreateTaskForm ? "Cancel" : "+ New Task"}
      </button>

      {/* Render the form only when creating or editing a task */}
      {showCreateTaskForm && (
        <form
          className="create-task-form"
          onSubmit={handleCreateTask}
        >
          <h2>
            {taskEditingId !== null
              ? "Edit Task"
              : "Create New Task"}
          </h2>

          {/* Task title */}
          <label htmlFor="taskTitle">Task Title</label>

          <input
            type="text"
            id="taskTitle"
            value={taskTitle}
            placeholder="Enter the name of task"
            onChange={(e) => setTaskTitle(e.target.value)}
            required
          />

          {/* Task description */}
          <label htmlFor="taskDescription">
            Task Description
          </label>

          <textarea
            id="taskDescription"
            value={taskDescription}
            placeholder="Describe your task"
            onChange={(e) =>
              setTaskDescription(e.target.value)
            }
          />

          {/* Associate the task with an existing project */}
          <label htmlFor="taskProjectId">Project</label>

          <select
            id="taskProjectId"
            value={taskProjectId}
            onChange={(e) => {
              const value = e.target.value;

              setTaskProjectId(
                value === "" ? "" : Number(value)
              );
            }}
            required
          >
            <option value="">Select a project</option>

            {projectList.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          {/* Set the task status */}
          <label htmlFor="taskStatus">Status</label>

          <select
            id="taskStatus"
            value={taskStatus}
            onChange={(e) =>
              setTaskStatus(
                e.target.value as Task["status"]
              )
            }
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          {/* Set the task priority */}
          <label htmlFor="taskPriority">Priority</label>

          <select
            id="taskPriority"
            value={taskPriority}
            onChange={(e) =>
              setTaskPriority(
                e.target.value as Task["priority"]
              )
            }
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <button
            className="create-task-submit"
            type="submit"
          >
            {taskEditingId !== null
              ? "Save Changes"
              : "Create Task"}
          </button>
        </form>
      )}

      {/* Hide the search controls when no tasks exist */}
      {taskList.length > 0 && (
        <div className="task-search">
          <label htmlFor="taskSearch">Search tasks</label>

          <div className="task-search-input-wrapper">
            <Search
              size={18}
              className="task-search-icon"
              aria-hidden="true"
            />

            <input
              ref={searchInputRef}
              type="search"
              id="taskSearch"
              placeholder="Search by title or description..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  setSearchQuery("");
                }
              }}
            />

            {/* Display the clear button only when the input has a value */}
            {searchQuery !== "" && (
              <button
                type="button"
                className="clear-task-search-btn"
                aria-label="Clear task search"
                onClick={handleClearSearch}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Display the result count when a filter is active */}
      {(normalizedQuery !== "" ||
        selectedProjectId !== "all") &&
        filteredTasks.length > 0 && (
          <p className="task-search-result-count">
            Showing {filteredTasks.length} of{" "}
            {taskList.length} tasks
          </p>
        )}

      {/* Display matching tasks or an appropriate empty-state message */}
      <div className="tasks-grid">
        {filteredTasks.length === 0 ? (
          <p className="tasks-empty-state">
            {getEmptyStateMessage()}
          </p>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleTaskStatusChange}
              onPriorityChange={handleTaskPriorityChange}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTask}
            />
          ))
        )}
      </div>
    </main>
  );
}

export default TasksPage;

