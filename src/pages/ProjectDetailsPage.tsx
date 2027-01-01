import type { Project } from "../types/project";
import type { Task } from "../types/task";
import { Link, useParams } from "react-router-dom";
import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import "../css/ProjectDetailsPage.css";

interface ProjectDetailsPageProps {
    projectList: Project[];
    taskList: Task[];
}

function ProjectDetailsPage({
    projectList,
    taskList,
}: ProjectDetailsPageProps) {

    const { projectId } = useParams();

    // Convert the URL parameter into a number
    const numericProjectId = Number(projectId);

    // Find the selected project
    const selectedProject = projectList.find(
        project => project.id === numericProjectId
    );

   // Handle missing projects
if (!selectedProject) {
    return (
        <main className="project-not-found">
            <p className="project-error-code">404</p>

            <h1>Project not found</h1>

            <p className="project-error-message">
                The project you are looking for does not exist
                or has been deleted.
            </p>

            <Link to="/projects" className="back-to-projects-btn">
                Back to Projects
            </Link>
        </main>
    );
}

    // Get all tasks belonging to the selected project
    const projectTasks = taskList.filter(
        task => task.projectId === selectedProject.id
    );

    // Calculate statistics for the selected project
    const totalTasks = projectTasks.length;

    const completedTasks = projectTasks.filter(
        task => task.status === "Done"
    ).length;

    const inProgressTasks = projectTasks.filter(
        task => task.status === "In Progress"
    ).length;

    const todoTasks = projectTasks.filter(
        task => task.status === "To Do"
    ).length;

    // Calculate completion percentage
    const completionRate = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    // Display the selected project details
    return (
        <main className="project-details-page">

            <Link to="/projects">← Back to Projects</Link>

            {/* Project information */}
            <h1>{selectedProject.name}</h1>

            <p>{selectedProject.description}</p>

            <p>Status: {selectedProject.status}</p>

            <p>
                Created:{" "}
                <time dateTime={selectedProject.createdAt}>
                    {selectedProject.createdAt}
                </time>
            </p>

      {/* Project statistics */}
<section className="project-statistics">
    <h2>Project Overview</h2>

    <div className="stats-grid">
        <StatCard title="Total Tasks" value={totalTasks} />
        <StatCard title="To Do" value={todoTasks} />
        <StatCard title="In Progress" value={inProgressTasks} />
        <StatCard title="Completed" value={completedTasks} />
    </div>

    {/* Project completion progress */}
  
<div className="project-details-progress">
    <div className="project-progress-header">
        <h3>Project Progress</h3>

        <span>{completionRate}%</span>
    </div>

    <ProgressBar
        percentage={completionRate}
        label={`${selectedProject.name} task completion`}
    />

    <p>
        {completedTasks} of {totalTasks} tasks completed
    </p>
</div>
</section>    

      {/* Associated project tasks */}
<section className="project-tasks">
    <h2>Project Tasks ({totalTasks})</h2>

    {projectTasks.length === 0 ? (
        <p className="project-tasks-empty">
            No tasks have been added to this project yet.
        </p>
    ) : (
        <ul className="project-task-list">
            {projectTasks.map(task => (
                <li
                    className="project-task-item"
                    key={task.id}
                >
                    <span className="project-task-title">
                        {task.title}
                    </span>

                    {/* Group task status and priority */}
                    <div className="project-task-meta">

                        {/* Dynamic status badge */}
                        <span
                            className={`status-badge status-${task.status
                                .toLowerCase()
                                .replaceAll(" ", "-")}`}
                        >
                            {task.status}
                        </span>

                        {/* Dynamic priority badge */}
                        <span
                            className={`priority-badge priority-${task.priority.toLowerCase()}`}
                        >
                            {task.priority} priority
                        </span>

                    </div>
                </li>
            ))}
        </ul>
    )}
</section>

        </main>
    );
}

export default ProjectDetailsPage;