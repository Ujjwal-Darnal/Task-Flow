import { useNavigate } from "react-router-dom";
import { FolderPlus, ListPlus, FolderOpen, ListChecks } from "lucide-react";
import "../css/QuickActions.css";

function QuickActions() {
  const navigate = useNavigate();

  return (
    <section className="quick-actions" aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading">Quick Actions</h2>

      <div className="quick-actions-buttons">
        <button type="button" onClick={() => navigate("/projects",{
          state:{openCreateForm:true}
        })}>
          <FolderPlus
            size={18}
            className="quick-action__icon--project"
            aria-hidden="true"
          />
          <span>New Project</span>
        </button>

        <button type="button" onClick={() => navigate("/tasks",{
          state:{openCreateForm:true}
        })}>
          <ListPlus
            size={18}
            className="quick-action__icon--task"
            aria-hidden="true"
          />
          <span>New Task</span>
        </button>

        <button type="button" onClick={() => navigate("/projects")}>
          <FolderOpen size={18} aria-hidden="true" />
          <span>View Projects</span>
        </button>

        <button type="button" onClick={() => navigate("/tasks")}>
          <ListChecks size={18} aria-hidden="true" />
          <span>View Tasks</span>
        </button>
      </div>
    </section>
  );
}

export default QuickActions;