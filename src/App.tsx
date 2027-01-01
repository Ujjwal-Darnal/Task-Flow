import ProjectsPage from "./pages/ProjectsPage";
import DashboardPage from "./pages/DashboardPage";
import TasksPage from "./pages/TasksPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import NotFoundPage from "./pages/NotFoundPage";
import Navbar from "./components/Navbar";

import { Route, Routes } from "react-router-dom";
import { useState, useEffect } from "react";

import { projects } from "./data/projects";
import { tasks } from "./data/tasks";

import type { Project } from "./types/project";
import type { Task } from "./types/task";

function App() {
    // Load projects from localStorage
    const [projectList, setProjectList] = useState<Project[]>(() => {
        try {
            const savedProjects = localStorage.getItem("taskflow-projects");

            if (savedProjects !== null) {
                return JSON.parse(savedProjects) as Project[];
            }
        } catch (error) {
            console.error("Could not load saved projects:", error);
        }

        return projects;
    });

    // Save projects to localStorage
    useEffect(() => {
        try {
            localStorage.setItem(
                "taskflow-projects",
                JSON.stringify(projectList)
            );
        } catch (error) {
            console.error("Could not save projects:", error);
        }
    }, [projectList]);

    // Load tasks from localStorage
    const [taskList, setTaskList] = useState<Task[]>(() => {
        try {
            const savedTasks = localStorage.getItem("taskflow-tasks");

            if (savedTasks !== null) {
                return JSON.parse(savedTasks) as Task[];
            }
        } catch (error) {
            console.error("Could not load saved tasks:", error);
        }

        return tasks;
    });

    // Save tasks to localStorage
    useEffect(() => {
        try {
            localStorage.setItem(
                "taskflow-tasks",
                JSON.stringify(taskList)
            );
        } catch (error) {
            console.error("Could not save tasks:", error);
        }
    }, [taskList]);

    return (
        <>
            <Navbar />

            <Routes>
                <Route
                    path="/"
                    element={
                        <DashboardPage
                            projectList={projectList}
                            taskList={taskList}
                        />
                    }
                />

                <Route
                    path="/projects"
                    element={
                        <ProjectsPage
                            projectList={projectList}
                            setProjectList={setProjectList}
                            taskList={taskList}
                        />
                    }
                />

                <Route
                    path="/tasks"
                    element={
                        <TasksPage
                            projectList={projectList}
                            taskList={taskList}
                            setTaskList={setTaskList}
                        />
                    }
                />

                <Route
                    path="/projects/:projectId"
                    element={
                        <ProjectDetailsPage
                            projectList={projectList}
                            taskList={taskList}
                        />
                    }
                />

                {/* Fallback route for unknown URLs */}
                <Route
                    path="*"
                    element={<NotFoundPage />}
                />
            </Routes>
        </>
    );
}

export default App;