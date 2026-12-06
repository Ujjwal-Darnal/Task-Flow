import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";
import ProjectCard from "../components/ProjectCard";
import type { Project } from "../types/project";
import type { Task } from "../types/task";
import "../css/ProjectsPage.css";

interface ProjectsPageProps {
    projectList: Project[];
    setProjectList: React.Dispatch<React.SetStateAction<Project[]>>;
    taskList: Task[];
}

function ProjectsPage({
    projectList,
    setProjectList,
    taskList,
}: ProjectsPageProps) {
    const location = useLocation();

    // The dashboard's New Project action opens the form on arrival.
    const [showCreateForm, setShowCreateForm] = useState<boolean>(
        location.state?.openCreateForm === true
    );
    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const searchInputRef = useRef<HTMLInputElement>(null);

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
    }

    function handleSubmitProject() {
        const trimmedName = projectName.trim();

        if (trimmedName === "") return;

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
                taskCount: 0,
            };

            setProjectList((prev) => [...prev, newProject]);
        }

        setProjectName("");
        setProjectDescription("");
        setEditingProjectId(null);
        setShowCreateForm(false);
    }

    function handleDeleteProject(id: number) {
        // Keep tasks linked to an existing project.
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

        // Reset the search so an old query can't hide the next project.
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
                    {showCreateForm ? "Cancel" : "+New Project"}
                </button>
            </div>

            {showCreateForm && (
                <form
                    className="create-project-form"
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
                        onChange={(e) => setProjectName(e.target.value)}
                        required
                    />

                    <label htmlFor="projectDescription">
                        Project Description
                    </label>
                    <textarea
                        id="projectDescription"
                        name="projectDescription"
                        value={projectDescription}
                        placeholder="Describe your project"
                        onChange={(e) => setProjectDescription(e.target.value)}
                    />

                    <button className="create-project-submit" type="submit">
                        {editingProjectId !== null
                            ? "Save Changes"
                            : "Create Project"}
                    </button>
                </form>
            )}

            {/* Only show search controls when there are projects to search. */}
            {projectList.length === 0 ? (
                <p className="projects-empty-state">
                    No projects yet. Create your first project to get started.
                </p>
            ) : (
                <>
                    <div className="project-search">
                        <label htmlFor="projectSearch">Search projects</label>

                        <div className="project-search-input-wrapper">
                            <Search
                                size={18}
                                className="project-search-icon"
                                aria-hidden="true"
                            />

                            <input
                                ref={searchInputRef}
                                id="projectSearch"
                                type="search"
                                placeholder="Search by name or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Escape") {
                                        e.preventDefault();
                                        setSearchQuery("");
                                    }
                                }}
                            />

                            {searchQuery !== "" && (
                                <button
                                    type="button"
                                    className="clear-search-btn"
                                    aria-label="Clear search"
                                    onClick={() => {
                                        setSearchQuery("");
                                        searchInputRef.current?.focus();
                                    }}
                                >
                                    <X size={18} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </div>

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