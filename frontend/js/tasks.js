
/* ========================================
   TASKFLOW - TASK MANAGEMENT
   ======================================== */

let tasks = [];

const taskElements = {
    tableBody: document.getElementById("tasksTableBody"),
    search: document.getElementById("taskSearch"),
    statusFilter: document.getElementById("statusFilter"),
    priorityFilter: document.getElementById("priorityFilter"),
    modal: document.getElementById("taskModal"),
    form: document.getElementById("taskForm"),
    modalTitle: document.getElementById("taskModalTitle"),
    taskId: document.getElementById("taskId"),
    taskName: document.getElementById("taskName"),
    priority: document.getElementById("taskPriority"),
    dueDate: document.getElementById("taskDueDate"),
    status: document.getElementById("taskStatus")
};


/* ========================================
   LOAD TASKS FROM BACKEND
   ======================================== */

async function loadTasks() {

    taskElements.tableBody.textContent = "Loading tasks...";

    try {

        const response = await TaskFlowAPI.TaskAPI.getAll();

        tasks = Array.isArray(response)
            ? response
            : response.content || [];

        displayTasks();

    } catch (error) {

        console.error("Unable to load tasks:", error);

        taskElements.tableBody.textContent =
            "Unable to load tasks. Please check your backend connection.";

    }

}


/* ========================================
   DISPLAY TASKS
   ======================================== */

function displayTasks() {

    const searchText =
        taskElements.search.value.trim().toLowerCase();

    const selectedStatus =
        taskElements.statusFilter.value;

    const selectedPriority =
        taskElements.priorityFilter.value;

    const filteredTasks = tasks.filter(task => {

        const name = (task.name || "").toLowerCase();

        const matchesSearch = name.includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            task.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;

    });

    taskElements.tableBody.replaceChildren();

    if (filteredTasks.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No tasks found.";

        row.appendChild(cell);
        taskElements.tableBody.appendChild(row);

        return;
    }

    filteredTasks.forEach(task => {

        const row = document.createElement("tr");

        // Task name
        const nameCell = document.createElement("td");
        nameCell.textContent = task.name || "Untitled";

        // Priority
        const priorityCell = document.createElement("td");
        priorityCell.textContent = task.priority || "Medium";

        // Due date
        const dateCell = document.createElement("td");
        dateCell.textContent = task.dueDate
            ? formatDate(task.dueDate)
            : "Not set";

        // Status
        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");
        statusBadge.className = getStatusClass(task.status);
        statusBadge.textContent = task.status || "Pending";

        statusCell.appendChild(statusBadge);

        // Actions
        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "page-button-secondary";

        editButton.addEventListener("click", () => {
            openEditModal(task);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "page-button-secondary";
        deleteButton.style.marginLeft = "8px";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actionsCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            priorityCell,
            dateCell,
            statusCell,
            actionsCell
        );

        taskElements.tableBody.appendChild(row);

    });

}


/* ========================================
   STATUS BADGE
   ======================================== */

function getStatusClass(status) {

    switch (status) {

        case "Completed":
            return "page-status page-status-completed";

        case "In Progress":
            return "page-status page-status-progress";

        case "Pending":
            return "page-status page-status-pending";

        default:
            return "page-status";

    }

}


/* ========================================
   FORMAT DATE
   ======================================== */

function formatDate(dateValue) {

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });

}


/* ========================================
   OPEN ADD TASK MODAL
   ======================================== */

function openAddModal() {

    taskElements.form.reset();

    taskElements.taskId.value = "";

    taskElements.modalTitle.textContent = "Add New Task";

    taskElements.modal.style.display = "flex";

}


/* ========================================
   OPEN EDIT TASK MODAL
   ======================================== */

function openEditModal(task) {

    taskElements.form.reset();

    taskElements.taskId.value = task.id;

    taskElements.taskName.value = task.name || "";

    taskElements.priority.value = task.priority || "Medium";

    taskElements.dueDate.value = task.dueDate || "";

    taskElements.status.value = task.status || "Pending";

    taskElements.modalTitle.textContent = "Edit Task";

    taskElements.modal.style.display = "flex";

}


/* ========================================
   CLOSE TASK MODAL
   ======================================== */

function closeTaskModal() {

    taskElements.modal.style.display = "none";

    taskElements.form.reset();

    taskElements.taskId.value = "";

}


/* ========================================
   SAVE TASK
   ======================================== */

async function saveTask(event) {

    event.preventDefault();

    const taskId = taskElements.taskId.value;

    const taskData = {
        name: taskElements.taskName.value.trim(),
        priority: taskElements.priority.value,
        dueDate: taskElements.dueDate.value,
        status: taskElements.status.value
    };

    if (!taskData.name || !taskData.dueDate) {
        alert("Please enter the task name and due date.");
        return;
    }

    const saveButton = taskElements.form.querySelector(
        'button[type="submit"]'
    );

    try {

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        if (taskId) {

            await TaskFlowAPI.TaskAPI.update(taskId, taskData);

            alert("Task updated successfully!");

        } else {

            await TaskFlowAPI.TaskAPI.create(taskData);

            alert("Task created successfully!");

        }

        closeTaskModal();

        await loadTasks();

    } catch (error) {

        alert(error.message || "Unable to save task.");

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Task";

    }

}


/* ========================================
   DELETE TASK
   ======================================== */

async function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {

        await TaskFlowAPI.TaskAPI.delete(id);

        alert("Task deleted successfully!");

        await loadTasks();

    } catch (error) {

        alert(error.message || "Unable to delete task.");

    }

}


/* ========================================
   EVENT LISTENERS
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("addTaskButton")
        ?.addEventListener("click", openAddModal);

    document.getElementById("closeTaskModal")
        ?.addEventListener("click", closeTaskModal);

    document.getElementById("cancelTaskButton")
        ?.addEventListener("click", closeTaskModal);

    taskElements.form?.addEventListener("submit", saveTask);

    taskElements.search?.addEventListener("input", displayTasks);

    taskElements.statusFilter?.addEventListener(
        "change",
        displayTasks
    );

    taskElements.priorityFilter?.addEventListener(
        "change",
        displayTasks
    );

    taskElements.modal?.addEventListener("click", event => {

        if (event.target === taskElements.modal) {
            closeTaskModal();
        }

    });

    loadTasks();

});
