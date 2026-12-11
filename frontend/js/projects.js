
/* ========================================
   TASKFLOW - PROJECT MANAGEMENT
   ======================================== */

let projects = [];

const projectElements = {
    grid: document.getElementById("projectGrid"),
    search: document.getElementById("projectSearch"),
    statusFilter: document.getElementById("projectStatusFilter"),
    addButton: document.getElementById("addProjectButton"),
    modal: document.getElementById("projectModal"),
    modalTitle: document.getElementById("projectModalTitle"),
    form: document.getElementById("projectForm"),
    id: document.getElementById("projectId"),
    name: document.getElementById("projectName"),
    description: document.getElementById("projectDescription"),
    status: document.getElementById("projectStatus"),
    progress: document.getElementById("projectProgress")
};


/* ========================================
   LOAD PROJECTS
   ======================================== */

async function loadProjects() {

    projectElements.grid.textContent = "Loading projects...";

    try {

        const response = await TaskFlowAPI.ProjectAPI.getAll();

        projects = Array.isArray(response)
            ? response
            : response.content || response.projects || [];

        displayProjects();

    } catch (error) {

        console.error("Unable to load projects:", error);

        projectElements.grid.textContent =
            "Unable to load projects. Please check your backend connection.";

    }

}


/* ========================================
   DISPLAY PROJECTS
   ======================================== */

function displayProjects() {

    const searchText =
        projectElements.search.value.trim().toLowerCase();

    const selectedStatus =
        projectElements.statusFilter.value;

    const filteredProjects = projects.filter(project => {

        const name = (project.name || "").toLowerCase();

        const matchesSearch = name.includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            project.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    projectElements.grid.replaceChildren();

    if (filteredProjects.length === 0) {

        const message = document.createElement("p");
        message.className = "page-empty";
        message.textContent = "No projects found.";

        projectElements.grid.appendChild(message);

        return;
    }

    filteredProjects.forEach(project => {

        const card = document.createElement("div");
        card.className = "project-card";

        const title = document.createElement("h3");
        title.textContent = project.name || "Untitled Project";

        const description = document.createElement("p");
        description.textContent =
            project.description || "No description available.";

        const status = document.createElement("span");
        status.className = getProjectStatusClass(project.status);
        status.textContent = project.status || "Active";

        const progress = document.createElement("p");
        const progressValue = Number(project.progress) || 0;

        progress.textContent = `Progress: ${progressValue}%`;

        const progressBar = document.createElement("div");
        progressBar.className = "project-progress";

        const progressFill = document.createElement("div");
        progressFill.className = "project-progress-fill";
        progressFill.style.width =
            `${Math.min(100, Math.max(0, progressValue))}%`;

        progressBar.appendChild(progressFill);

        const actions = document.createElement("div");
        actions.className = "project-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "page-button-secondary";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            openEditProject(project);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "page-button-secondary";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteProject(project.id);
        });

        actions.append(editButton, deleteButton);

        card.append(
            title,
            description,
            status,
            progress,
            progressBar,
            actions
        );

        projectElements.grid.appendChild(card);

    });

}


/* ========================================
   PROJECT STATUS STYLING
   ======================================== */

function getProjectStatusClass(status) {

    switch (status) {

        case "Completed":
            return "page-status page-status-completed";

        case "On Hold":
            return "page-status page-status-pending";

        case "Active":
            return "page-status page-status-progress";

        default:
            return "page-status";

    }

}


/* ========================================
   OPEN CREATE PROJECT MODAL
   ======================================== */

function openAddProjectModal() {

    projectElements.form.reset();

    projectElements.id.value = "";

    projectElements.progress.value = 0;

    projectElements.modalTitle.textContent = "Create New Project";

    projectElements.modal.style.display = "flex";

}


/* ========================================
   OPEN EDIT PROJECT MODAL
   ======================================== */

function openEditProject(project) {

    projectElements.form.reset();

    projectElements.id.value = project.id;

    projectElements.name.value = project.name || "";

    projectElements.description.value =
        project.description || "";

    projectElements.status.value =
        project.status || "Active";

    projectElements.progress.value =
        project.progress ?? 0;

    projectElements.modalTitle.textContent = "Edit Project";

    projectElements.modal.style.display = "flex";

}


/* ========================================
   CLOSE PROJECT MODAL
   ======================================== */

function closeProjectModal() {

    projectElements.modal.style.display = "none";

    projectElements.form.reset();

    projectElements.id.value = "";

}


/* ========================================
   SAVE PROJECT
   ======================================== */

async function saveProject(event) {

    event.preventDefault();

    const projectId = projectElements.id.value;

    const projectData = {
        name: projectElements.name.value.trim(),
        description: projectElements.description.value.trim(),
        status: projectElements.status.value,
        progress: Number(projectElements.progress.value)
    };

    if (!projectData.name) {

        alert("Please enter a project name.");
        return;

    }

    if (
        !Number.isInteger(projectData.progress) ||
        projectData.progress < 0 ||
        projectData.progress > 100
    ) {

        alert("Progress must be between 0 and 100.");
        return;

    }

    const saveButton = projectElements.form.querySelector(
        'button[type="submit"]'
    );

    try {

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        if (projectId) {

            await TaskFlowAPI.ProjectAPI.update(
                projectId,
                projectData
            );

            alert("Project updated successfully!");

        } else {

            await TaskFlowAPI.ProjectAPI.create(projectData);

            alert("Project created successfully!");

        }

        closeProjectModal();

        await loadProjects();

    } catch (error) {

        alert(error.message || "Unable to save project.");

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Project";

    }

}


/* ========================================
   DELETE PROJECT
   ======================================== */

async function deleteProject(id) {

    if (!confirm("Are you sure you want to delete this project?")) {
        return;
    }

    try {

        await TaskFlowAPI.ProjectAPI.delete(id);

        alert("Project deleted successfully!");

        await loadProjects();

    } catch (error) {

        alert(error.message || "Unable to delete project.");

    }

}


/* ========================================
   EVENT LISTENERS
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    projectElements.addButton?.addEventListener(
        "click",
        openAddProjectModal
    );

    document.getElementById("closeProjectModal")
        ?.addEventListener("click", closeProjectModal);

    document.getElementById("cancelProjectButton")
        ?.addEventListener("click", closeProjectModal);

    projectElements.form?.addEventListener(
        "submit",
        saveProject
    );

    projectElements.search?.addEventListener(
        "input",
        displayProjects
    );

    projectElements.statusFilter?.addEventListener(
        "change",
        displayProjects
    );

    projectElements.modal?.addEventListener("click", event => {

        if (event.target === projectElements.modal) {
            closeProjectModal();
        }

    });

    loadProjects();

});
