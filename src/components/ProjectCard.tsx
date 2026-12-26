import type { Project } from "../types/project";
import "../css/ProjectCard.css"
import "../css/index.css"
import {Link} from "react-router-dom";

interface ProjectCardProps {
  project: Project;
  onDelete:(id:number) => void;
  onStatusChange:(id:number,status:Project["status"])=>void;
  onEdit:(id:number)=>void;
  taskCount:number;
}

function ProjectCard({ project,onDelete,onStatusChange,onEdit,taskCount }: ProjectCardProps) {
  return (
    <article className="project-card">
      <h2>{project.name}</h2>

      <p>{project.description}</p>      
                                            
     
     <div className="project-status">
  <label htmlFor={`project-status-${project.id}`}>
    Status:
  </label>

  <select
    id={`project-status-${project.id}`}
    name="status"
    value={project.status}
    onChange={(e) =>
      onStatusChange(project.id, e.target.value as Project["status"])
    }
  >
    <option value="Active">Active</option>
    <option value="Completed">Completed</option>
    <option value="Archived">Archived</option>
  </select>
</div>

{/* Project metadata */}
<div className="project-meta">
  <p>Tasks: {taskCount}</p>

  <p>
    Created:{" "}
    <time dateTime={project.createdAt}>
      {project.createdAt}
    </time>
  </p>
</div>
    
<div className="project-footer">

  <Link 
  className="view-project-link"
  to={`/projects/${project.id}`}>
   View details →
  </Link>
      <button
      className="delete-project-btn"
  type="button"
  onClick={() => onDelete(project.id)}
  aria-label={`Delete ${project.name}`}
>
  Delete
</button>
<button
className="edit-project-btn"
type="button"
onClick={()=>onEdit(project.id)}
aria-label={`Edit ${project.name}`}>Edit</button>
</div>
    </article>
  );
}

export default ProjectCard; 