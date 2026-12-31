import TaskCard from "../components/TaskCard";
import { useState } from "react";
import "../css/TasksPage.css";
import "../css/FormValidation.css";
import type { Task } from "../types/task";
import type { Project } from "../types/project";
import type { Dispatch, SetStateAction } from "react";
import { useCreationDraft } from "../hooks/useCreationDraft";
import SearchInput from "../components/SearchInput";
import { RotateCcw } from "lucide-react";

interface TasksPageProps {
  projectList: Project[];
  taskList: Task[];
  setTaskList: Dispatch<SetStateAction<Task[]>>;
}
interface TaskFormErrors {
  title?: string;
  description?: string;
  projectId?: string;
}

type TaskSortOption =
  | "newest"
  | "oldest"
  | "title-asc"
  | "title-desc"
  | "priority-high"
  | "priority-low";

const priorityOrder = {
  Low: 1,
  Medium: 2,
  High: 3,
};

type TaskDraft = Pick<Task, "title" | "description" | "status" | "priority"> & {
  projectId: number | "";
};

const emptyTask: TaskDraft = {
  title: "",
  description: "",
  status: "To Do",
  priority: "Medium",
  projectId: "",
};

function parseTaskDraft(value: unknown, projects: Project[]): TaskDraft | null {
  if (!value || typeof value !== "object") return null;
  const { title, description, status, priority, projectId } =
    value as Partial<TaskDraft>;
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    (status !== "To Do" && status !== "In Progress" && status !== "Done") ||
    (priority !== "High" && priority !== "Medium" && priority !== "Low")
  )
    return null;
  // Preserve typed text even if the linked project has since been deleted.
  return {
    title,
    description,
    status,
    priority,
    projectId:
      typeof projectId === "number" && projects.some((p) => p.id === projectId)
        ? projectId
        : "",
  };
}

function TasksPage({ projectList, taskList, setTaskList }: TasksPageProps) {
  // Project filter and search state
  const [selectedProjectId, setSelectedProjectId] = useState<number | "all">(
    "all",
  );

  const [searchQuery, setSearchQuery] = useState("");

  // State for filtering tasks by status
  const [selectedStatus, setSelectedStatus] = useState<"all" | Task["status"]>(
    "all",
  );

  //state for filtering tasks by priority
  const [selectedPriority, setSelectedPriority] = useState<
    "all" | Task["priority"]
  >("all");

  //state for sorting
  const [sortBy, setSortBy] = useState<TaskSortOption>("newest");

  const form = useCreationDraft<TaskDraft>(
    "taskflow-task-draft",
    emptyTask,
    (value) => parseTaskDraft(value, projectList),
  );
  const { isOpen: showCreateTaskForm, editingId: taskEditingId } = form;
  const {
    title: taskTitle,
    description: taskDescription,
    projectId: taskProjectId,
    status: taskStatus,
    priority: taskPriority,
  } = form.fields;
  const [errors, setErrors] = useState<TaskFormErrors>({});
  // Normalize the query for case-insensitive searching
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedProjectId !== "all" ||
    selectedStatus !== "all" ||
    selectedPriority !== "all" ||
    sortBy !== "newest";

  // validate task form

  function validateTaskForm(): TaskFormErrors {
    const validationErrors: TaskFormErrors = {};

    const trimmedTitle = taskTitle.trim();
    const trimmedDescription = taskDescription.trim();

    //validate task title
    if (!trimmedTitle) {
      validationErrors.title = "Task title is required";
    } else if (trimmedTitle.length < 3) {
      validationErrors.title = "Task title must be at least 3 characters";
    } else if (trimmedTitle.length > 100) {
      validationErrors.title = "Task title cannot exceed 100 characters";
    }

    // validate task description
    if (trimmedDescription.length > 500) {
      validationErrors.description = "Description cannot exceed 500 characters";
    }

    //validate project selection
    if (taskProjectId === "") {
      validationErrors.projectId = "Please select a project.";
    } else if (!projectList.some((project) => project.id === taskProjectId)) {
      validationErrors.projectId = "Selected project does not exist";
    }

    return validationErrors;
  }

  // Combine project filtering, status filtering, priority filtering and searching
  const filteredTasks = taskList.filter((task) => {
    const matchesProject =
      selectedProjectId === "all" || task.projectId === selectedProjectId;

    const matchesSearch =
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.description.toLowerCase().includes(normalizedQuery);

    const matchesStatus =
      selectedStatus === "all" || task.status === selectedStatus;

    const matchesPriority =
      selectedPriority === "all" || task.priority === selectedPriority;

    // A task must satisfy all four filtering conditions
    return matchesProject && matchesSearch && matchesStatus && matchesPriority;
  });

  // Determine the appropriate message when no tasks are displayed
  function getEmptyStateMessage() {
    if (taskList.length === 0) {
      return "No tasks yet. Create your first task.";
    }

    return "No tasks match your selected filters.";
  }

  // Update the status of an existing task
  function handleTaskStatusChange(id: number, newStatus: Task["status"]) {
    setTaskList((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task,
      ),
    );
  }

  // Update the priority of an existing task
  function handleTaskPriorityChange(id: number, newPriority: Task["priority"]) {
    setTaskList((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, priority: newPriority } : task,
      ),
    );
  }

  // Handle both task creation and editing
  function handleCreateTask(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedTitle = taskTitle.trim();

    // Validate task form
    const validationErrors = validateTaskForm();

    setErrors(validationErrors);

    // Stop submission if validation errors exist
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // TypeScript type narrowing
    if (taskProjectId === "") {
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
            : task,
        ),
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
  }
  function resetTaskForm() {
    form.closeForm();
    setErrors({});
  }
  // Delete a task after user confirmation
  function handleDeleteTask(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) {
      return;
    }

    setTaskList((prev) => prev.filter((task) => task.id !== id));

    // Reset the search when the last remaining task is deleted
    if (taskList.length === 1) {
      setSearchQuery("");
    }

    // Close the editing form if the task being edited is deleted
    if (taskEditingId === id) {
      resetTaskForm();
    }
  }

  // Populate the form with the selected task's existing values
  function handleEditTask(id: number) {
    const taskToEdit = taskList.find((task) => task.id === id);

    if (!taskToEdit) return;

    const { title, description, status, priority, projectId } = taskToEdit;
    form.openEdit(id, { title, description, status, priority, projectId });
    setErrors({});
  }
  // sort the filtered tasks based on the selected sorting option
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);

      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);

      case "title-asc":
        return a.title.localeCompare(b.title);

      case "title-desc":
        return b.title.localeCompare(a.title);

      case "priority-high":
        return priorityOrder[b.priority] - priorityOrder[a.priority];

      case "priority-low":
        return priorityOrder[a.priority] - priorityOrder[b.priority];

      default:
        return 0;
    }
  });

  //function to reset the filters

  function resetFilters() {
    setSearchQuery("");
    setSelectedProjectId("all");
    setSelectedPriority("all");
    setSelectedStatus("all");
    setSortBy("newest");
  }
  return (
    <main className="tasks-page">
      <h1>Tasks</h1>

      {/* Task filters */}
      <div className="tasks-filter">
        {/* Filter tasks by their associated project */}
        <div className="tasks-filter-group">
          <label htmlFor="selectedProjectId">Filter by Project</label>

          <select
            name="project"
            id="selectedProjectId"
            value={selectedProjectId}
            onChange={(e) => {
              const value = e.target.value;

              setSelectedProjectId(value === "all" ? "all" : Number(value));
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

        {/* Filter tasks by their status */}
        <div className="tasks-filter-group">
          <label htmlFor="selectedStatusId">Filter by Status</label>

          <select
            name="status"
            id="selectedStatusId"
            value={selectedStatus}
            onChange={(e) => {
              const value = e.target.value;

              setSelectedStatus(value as Task["status"] | "all");
            }}
          >
            <option value="all">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>

        {/* filter tasks by their priority */}
        <div className="tasks-filter-group">
          <label htmlFor="selectPriorityId">Filter by Priority</label>

          <select
            name="priority"
            id="selectPriorityId"
            value={selectedPriority}
            onChange={(e) => {
              const value = e.target.value;

              setSelectedPriority(value as Task["priority"] | "all");
            }}
          >
            <option value="all">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* sorting the tasks  */}
        <div className="tasks-filter-group">
          <label htmlFor="sortId">Sort By</label>

          <select
            name="sortBy"
            id="sortId"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
            <option value="priority-high">Priority (High to Low)</option>
            <option value="priority-low">Priority (Low to High)</option>
          </select>
        </div>

        <button
          className="reset-filters-btn"
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset Filters
        </button>
      </div>

      {/* Toggle the task creation form */}
      <button
        type="button"
        className="new-task-btn"
        onClick={() => {
          if (showCreateTaskForm) resetTaskForm();
          else form.openCreate();
        }}
      >
        {showCreateTaskForm ? "Cancel" : "+ New Task"}
      </button>

      {/* Render the form only when creating or editing a task */}
      {showCreateTaskForm && (
        <form
          className="create-task-form validation-form"
          noValidate
          onSubmit={handleCreateTask}
        >
          <h2>{taskEditingId !== null ? "Edit Task" : "Create New Task"}</h2>

          {/* Task title */}
          <label htmlFor="taskTitle">Task Title</label>

          <input
            type="text"
            id="taskTitle"
            value={taskTitle}
            placeholder="Enter the name of task"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "taskTitleError" : undefined}
            required
            onChange={(e) => {
              const newTitle = e.target.value;
              form.update({ title: newTitle });

              const trimmedTitle = newTitle.trim();
              if (
                errors.title &&
                trimmedTitle.length >= 3 &&
                trimmedTitle.length <= 100
              ) {
                setErrors((prev) => ({
                  ...prev,
                  title: undefined,
                }));
              }
            }}
          />
          {errors.title && (
            <p id="taskTitleError" className="form-error" role="alert">
              {errors.title}
            </p>
          )}

          {/* Task description */}
          <label htmlFor="taskDescription">Task Description</label>

          <textarea
            id="taskDescription"
            value={taskDescription}
            placeholder="Describe your task"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "taskDescriptionError" : undefined
            }
            onChange={(e) => {
              const newDescription = e.target.value;
              form.update({ description: newDescription });

              const trimmedDescription = newDescription.trim();

              if (errors.description && trimmedDescription.length <= 500) {
                setErrors((prev) => ({
                  ...prev,
                  description: undefined,
                }));
              }
            }}
          />

          {errors.description && (
            <p id="taskDescriptionError" className="form-error" role="alert">
              {errors.description}
            </p>
          )}

          {/* Associate the task with an existing project */}
          <label htmlFor="taskProjectId">Project</label>

          <select
            id="taskProjectId"
            value={taskProjectId}
            aria-invalid={Boolean(errors.projectId)}
            aria-describedby={
              errors.projectId ? "taskProjectIdError" : undefined
            }
            onChange={(e) => {
              const value = e.target.value;

              const newProjectId = value === "" ? "" : Number(value);

              form.update({ projectId: newProjectId });

              if (
                errors.projectId &&
                projectList.some((project) => project.id === newProjectId)
              ) {
                setErrors((prev) => ({
                  ...prev,
                  projectId: undefined,
                }));
              }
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

          {errors.projectId && (
            <p id="taskProjectIdError" className="form-error" role="alert">
              {errors.projectId}
            </p>
          )}

          {/* Set the task status */}
          <label htmlFor="taskStatus">Status</label>

          <select
            id="taskStatus"
            value={taskStatus}
            onChange={(e) =>
              form.update({ status: e.target.value as Task["status"] })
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
              form.update({ priority: e.target.value as Task["priority"] })
            }
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {/* Submit the task creation or editing form */}
          <button className="create-task-submit" type="submit">
            {taskEditingId !== null ? "Save Changes" : "Create Task"}
          </button>
        </form>
      )}

      {/* Display the search input when tasks exist */}
      {taskList.length > 0 && (
        <SearchInput
          label="Search tasks"
          placeholder="Search by title or description..."
          value={searchQuery}
          onChange={setSearchQuery}
        />
      )}

      {/* Display the result count when a filter is active */}
      {(normalizedQuery !== "" ||
        selectedProjectId !== "all" ||
        selectedStatus !== "all" ||
        selectedPriority !== "all") &&
        filteredTasks.length > 0 && (
          <p className="task-search-result-count">
            Showing {filteredTasks.length} of {taskList.length} tasks
          </p>
        )}

      {/* Display matching tasks or an appropriate empty-state message */}
      <div className="tasks-grid">
        {filteredTasks.length === 0 ? (
          <p className="tasks-empty-state">{getEmptyStateMessage()}</p>
        ) : (
          sortedTasks.map((task) => (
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
