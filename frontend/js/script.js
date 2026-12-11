
/* ========================================
   TASKFLOW - DASHBOARD LOGIC
   Connected to Spring Boot + MySQL
   ======================================== */

// Tasks loaded from the backend
let tasks = [];

const taskTable = document.getElementById("taskTable");
const modal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");


/* ========================================
   LOAD TASKS FROM BACKEND
   ======================================== */

async function loadTasks() {

    try {

        const response = await TaskFlowAPI.TaskAPI.getAll();

        tasks = response.map(task => ({
            id: task.id,
            name: task.name,
            priority: task.priority,
            date: task.dueDate,
            status: task.status
        }));

        displayTasks();

    } catch (error) {

        console.error("Unable to load tasks:", error);

        taskTable.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    Unable to load tasks. Please refresh the page.
                </td>
            </tr>
        `;

    }

}


/* ========================================
   DISPLAY TASKS
   ======================================== */

function displayTasks() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filter = document.getElementById("statusFilter").value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.name.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || task.status === filter;

        return matchesSearch && matchesStatus;

    });

    taskTable.innerHTML = "";

    if (filteredTasks.length === 0) {

        taskTable.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    No matching tasks found.
                </td>
            </tr>
        `;

    }

    filteredTasks.forEach(task => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.className = "task-name";
        nameCell.textContent = task.name;

        const priorityCell = document.createElement("td");

        const priorityBadge = document.createElement("span");
        priorityBadge.className =
            "priority " + task.priority.toLowerCase();

        priorityBadge.textContent = task.priority;
        priorityCell.appendChild(priorityBadge);

        const dateCell = document.createElement("td");
        dateCell.textContent = task.date || "No due date";

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");
        statusBadge.className =
            "status " + task.status.toLowerCase().replace(" ", "-");

        statusBadge.textContent = task.status;
        statusCell.appendChild(statusBadge);

        row.append(
            nameCell,
            priorityCell,
            dateCell,
            statusCell
        );

        taskTable.appendChild(row);

    });

    updateStatistics();

}


/* ========================================
   UPDATE DASHBOARD STATISTICS
   ======================================== */

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const working = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent =
        completed;

    document.getElementById("progressTasks").textContent =
        working;

    document.getElementById("pendingTasks").textContent =
        pending;

    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressCompleted").textContent =
        completed;

    document.getElementById("progressWorking").textContent =
        working;

    document.getElementById("progressPending").textContent =
        pending;

    document.getElementById("progressCircle").style.background =
        `conic-gradient(#347ff0 0% ${percentage}%, #eaf0f8 ${percentage}% 100%)`;

}


/* ========================================
   OPEN AND CLOSE TASK FORM
   ======================================== */

document.getElementById("openTaskForm").addEventListener(
    "click", () => {
        modal.classList.add("show");
    }
);

document.getElementById("closeTaskForm").addEventListener(
    "click", () => {
        modal.classList.remove("show");
    }
);

modal.addEventListener("click", event => {

    if (event.target === modal) {
        modal.classList.remove("show");
    }

});


/* ========================================
   CREATE TASK - SAVE TO MYSQL
   ======================================== */

taskForm.addEventListener("submit", async event => {

    event.preventDefault();

    const name =
        document.getElementById("newTaskName").value.trim();

    const priority =
        document.getElementById("newTaskPriority").value;

    const date =
        document.getElementById("newTaskDate").value;

    const status =
        document.getElementById("newTaskStatus").value;

    if (!name || !date) {

        alert("Please enter all required details.");
        return;

    }

    const newTask = {
        name: name,
        priority: priority,
        dueDate: date,
        status: status
    };

    try {

        const savedTask = await TaskFlowAPI.TaskAPI.create(newTask);

        // Add the task returned by the backend
        tasks.unshift({
            id: savedTask.id,
            name: savedTask.name,
            priority: savedTask.priority,
            date: savedTask.dueDate,
            status: savedTask.status
        });

        taskForm.reset();
        modal.classList.remove("show");

        document.getElementById("searchInput").value = "";
        document.getElementById("statusFilter").value = "All";

        displayTasks();

        alert("Task saved successfully!");

    } catch (error) {

        console.error("Task creation failed:", error);

        alert("Unable to save task: " + error.message);

    }

});


/* ========================================
   SEARCH AND FILTER
   ======================================== */

document.getElementById("searchInput").addEventListener(
    "input", displayTasks
);

document.getElementById("statusFilter").addEventListener(
    "change", displayTasks
);


/* ========================================
   INITIALIZE DASHBOARD
   ======================================== */

loadTasks();
