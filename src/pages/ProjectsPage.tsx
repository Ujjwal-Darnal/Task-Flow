import { useState } from "react";
import { useLocation } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import SearchInput from "../components/SearchInput";
import type { Project } from "../types/project";
import type { Task } from "../types/task";
import "../css/ProjectsPage.css";
import "../css/FormValidation.css";


interface ProjectsPageProps {
    projectList: Project[];
    setProjectList: React.Dispatch<React.SetStateAction<Project[]>>;
    taskList: Task[];
}

interface ProjectFormErrors {
    name?: string;
    description?: string;
}

function ProjectsPage({
    projectList,
    setProjectList,
    taskList,
}: ProjectsPageProps) {
    const location = useLocation();

    // The dashboard's New Project action opens the form on arrival.
    const [showCreateForm, setShowCreateForm] = useState(
        location.state?.openCreateForm === true
    );
    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // error state
    const [errors, setErrors] = useState<ProjectFormErrors>({});

    // Spaces-only input behaves like an empty search.
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredProjects = projectList.filter((project) => {
        return (
            project.name.toLowerCase().includes(normalizedQuery) ||
            project.description.toLowerCase().includes(normalizedQuery)
        );
    });

    function toggleCreateForm() {
        setProjectName("");
        setProjectDescription("");
        setEditingProjectId(null);
        setShowCreateForm((prev) => !prev);
        setErrors({});
    }


    // function to check validation error

    function validateProjectForm(): ProjectFormErrors {
        const validationErrors: ProjectFormErrors = {};

        const trimmedName = projectName.trim();
        const trimmedDescription = projectDescription.trim();

        //validate project name
        if (!trimmedName) {
            validationErrors.name = "Project name is required"
        }
        else if (trimmedName.length < 3) {
            validationErrors.name = "Project name must be at least 3 characters"
        }
        else if (trimmedName.length > 100) {
            validationErrors.name = "Project name cannot exceed 100 characters"
        }

        // Validate project description
        if (trimmedDescription.length > 500) {
            validationErrors.description = "Description cannot exceed 500 characters.";
        }

        return validationErrors;
    }

    function handleSubmitProject() {
        const trimmedName = projectName.trim();

        const validationErrors = validateProjectForm();

        setErrors(validationErrors);

        //stop submission if validation error exists
        if (Object.keys(validationErrors).length > 0) {
            return;
        }



        if (editingProjectId !== null) {
            setProjectList((prev) =>
                prev.map((project) =>
                    project.id === editingProjectId
                        ? {
                            ...project,
                            name: trimmedName,
                            description: projectDescription.trim(),
                        }
                        : project
                )
            );
        } else {
            const newProject: Project = {
                id: Math.max(0, ...projectList.map((project) => project.id)) + 1,
                name: trimmedName,
                description: projectDescription.trim(),
                status: "Active",
                createdAt: new Date().toISOString().slice(0, 10),

            };

            setProjectList((prev) => [...prev, newProject]);
        }

        setProjectName("");
        setProjectDescription("");
        setEditingProjectId(null);
        setShowCreateForm(false);
    }

    function handleDeleteProject(id: number) {
        const hasTasks = taskList.some((task) => task.projectId === id);

        if (hasTasks) {
            alert("Cannot delete this project because it contains tasks.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        setProjectList((prev) => prev.filter((project) => project.id !== id));

        // Reset the search when the last project is deleted.
        if (projectList.length === 1) {
            setSearchQuery("");
        }
    }

    function handleStatusChange(id: number, newStatus: Project["status"]) {
        setProjectList((prev) =>
            prev.map((project) =>
                project.id === id ? { ...project, status: newStatus } : project
            )
        );
    }

    function handleEditProject(id: number) {
        const projectToEdit = projectList.find((project) => project.id === id);

        if (!projectToEdit) return;

        setEditingProjectId(id);
        setProjectName(projectToEdit.name);
        setProjectDescription(projectToEdit.description);
        setShowCreateForm(true);
        setErrors({});
    }

    function getProjectTaskCount(projectId: number): number {
        return taskList.filter(task => task.projectId === projectId).length
    }

    return (
        <div className="projects-page">
            <div className="projects-header">
                <div>
                    <h1>Projects</h1>
                    <p>Manage and organize your projects</p>
                </div>

                <button
                    type="button"
                    className="new-project-btn"
                    onClick={toggleCreateForm}
                >
                    {showCreateForm ? "Cancel" : "+ New Project"}
                </button>
            </div>

            {showCreateForm && (
                <form
                    className="create-project-form validation-form"
                    noValidate
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitProject();
                    }}
                >
                    <h2>
                        {editingProjectId !== null
                            ? "Edit Project"
                            : "Create New Project"}
                    </h2>

                    <label htmlFor="projectName">Project Name</label>
                    <input
                        id="projectName"
                        type="text"
                        value={projectName}
                        placeholder="Enter project name"
                        required
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "projectNameError" : undefined}
                        onChange={(e)=>{
                            const newName = e.target.value;
                            setProjectName(newName);

                            const trimmedName = newName.trim();
                            
                            if(trimmedName.length>=3 && trimmedName.length <=100){
                                setErrors((prev)=>({
                                    ...prev,
                                    name:undefined,
                                }));
                            }
                        }}
                    />
                    {errors.name && (
                        <p
                            id="projectNameError"
                            className="form-error"
                            role="alert">
                            {errors.name}
                        </p>
                    )}

                    <label htmlFor="projectDescription">
                        Project Description
                    </label>
                    <textarea
                        id="projectDescription"
                        name="projectDescription"
                        value={projectDescription}
                        placeholder="Describe your project"
                        aria-invalid={Boolean(errors.description)}
                        aria-describedby={
                            errors.description ? "projectDescriptionError" : undefined}
                        onChange = {(e)=>{
                            const newDescription = e.target.value;
                            setProjectDescription(newDescription);

                            const trimmedDescription = newDescription.trim();

                            if(trimmedDescription.length<=500){
                                setErrors((prev)=>({
                                    ...prev,
                                    description:undefined
                                }))
                            }
                        }}
                    
                    />
                    {errors.description && (
                        <p
                            id="projectDescriptionError"
                            className="form-error"
                            role="alert"
                        >
                            {errors.description}
                        </p>
                    )}

                    <button className="create-project-submit" type="submit">
                        {editingProjectId !== null
                            ? "Save Changes"
                            : "Create Project"}
                    </button>
                </form>
            )}

            {projectList.length === 0 ? (
                <p className="projects-empty-state">
                    No projects yet. Create your first project to get started.
                </p>
            ) : (
                <>
                    <SearchInput
                        label="Search projects"
                        placeholder="Search by name or description"
                        value={searchQuery}
                        onChange={setSearchQuery}
                    />

                    {normalizedQuery !== "" && filteredProjects.length > 0 && (
                        <p className="search-result-count">
                            Showing {filteredProjects.length} of{" "}
                            {projectList.length} projects
                        </p>
                    )}

                    {filteredProjects.length === 0 ? (
                        <p className="projects-empty-state">
                            No projects match “{searchQuery.trim()}”.
                        </p>
                    ) : (
                        <div className="project-grid">
                            {filteredProjects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    onDelete={handleDeleteProject}
                                    onStatusChange={handleStatusChange}
                                    onEdit={handleEditProject}
                                    taskCount={getProjectTaskCount(project.id)}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default ProjectsPage;