import type { Project } from "../types/project";
import "../css/ProjectOverviewCard.css";
interface ProjectOverviewCardProps
  extends Pick<Project, "name" | "status"> {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
}

export default function ProjectOverviewCard({
  name,
  status,
  totalTasks,
  completedTasks,
  completionRate,
}: ProjectOverviewCardProps) {
  return (
    <div className="project-overview-card">

      {/* Project header */}
      <div className="project-overview-header">
        <h3>{name}</h3>

        <span
          className={`project-overview-status ${status.toLowerCase()}`}
        >
          {status}
        </span>
      </div>

      {/* Project statistics */}
      <div className="project-overview-stats">
        <p>
          {completedTasks} of {totalTasks} tasks completed
        </p>

        <span className="project-overview-percentage">
          {completionRate}%
        </span>
      </div>

      {/* Project progress bar */}
      <div
        className="project-progress-bar"
        role="progressbar"
        aria-label={`${name} task progress`}
        aria-valuenow={completionRate}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="project-progress-fill"
          style={{ width: `${completionRate}%` }}
        />
      </div>

    </div>
  );
}