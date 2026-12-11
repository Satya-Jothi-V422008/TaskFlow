
/* ========================================
   TASKFLOW - PRIORITY CALENDAR
   ======================================== */

let calendarTasks = [];
let currentDate = new Date();
let selectedDateKey = null;

const calendarElements = {
    month: document.getElementById("calendarMonth"),
    dates: document.getElementById("calendarDates"),
    upcoming: document.getElementById("upcomingTasksBody"),
    previous: document.getElementById("previousMonth"),
    next: document.getElementById("nextMonth"),
    today: document.getElementById("todayButton")
};


/* ========================================
   LOAD TASKS
   ======================================== */

async function loadCalendarTasks() {

    calendarElements.dates.textContent = "Loading calendar...";

    try {

        const response = await TaskFlowAPI.TaskAPI.getAll();

        calendarTasks = Array.isArray(response)
            ? response
            : response.content || response.tasks || [];

        renderCalendar();
        renderUpcomingTasks();

    } catch (error) {

        console.error("Unable to load calendar tasks:", error);

        calendarElements.dates.textContent =
            "Unable to load calendar. Please check your backend connection.";

        calendarElements.upcoming.textContent =
            "Unable to load upcoming tasks.";

    }

}


/* ========================================
   DATE HELPERS
   ======================================== */

function getLocalDateKey(date) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function getTaskDateKey(value) {

    if (!value) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return getLocalDateKey(date);

}


/* ========================================
   PRIORITY HELPERS
   ======================================== */

function getPriorityLevel(priority) {

    const value = String(priority || "Medium").toLowerCase();

    if (value === "high") return 3;
    if (value === "medium") return 2;
    if (value === "low") return 1;

    return 2;

}


function getPriorityClass(tasks) {

    if (tasks.length === 0) return "";

    const highestPriority = Math.max(
        ...tasks.map(task => getPriorityLevel(task.priority))
    );

    if (highestPriority === 3) return "priority-high";
    if (highestPriority === 2) return "priority-medium";

    return "priority-low";

}


/* ========================================
   CALENDAR LEGEND
   ======================================== */

function renderCalendarLegend() {

    let legend = document.getElementById("calendarLegend");

    if (!legend) {

        legend = document.createElement("div");
        legend.id = "calendarLegend";
        legend.className = "calendar-legend";

        calendarElements.dates.after(legend);

    }

    legend.replaceChildren();

    const priorities = [
        { label: "High Priority", className: "legend-high" },
        { label: "Medium Priority", className: "legend-medium" },
        { label: "Low Priority", className: "legend-low" }
    ];

    priorities.forEach(priority => {

        const item = document.createElement("div");
        item.className = "legend-item";

        const color = document.createElement("span");
        color.className = `legend-color ${priority.className}`;

        const label = document.createElement("span");
        label.textContent = priority.label;

        item.append(color, label);
        legend.appendChild(item);

    });

}


/* ========================================
   SELECTED DATE TASK DETAILS
   ======================================== */

function showSelectedDateTasks(dateKey) {

    let panel = document.getElementById("selectedDateTasks");

    if (!panel) {

        panel = document.createElement("section");
        panel.id = "selectedDateTasks";
        panel.className = "calendar-selected-tasks";

        const calendarCard = calendarElements.dates.closest(".calendar-card");

        calendarCard.after(panel);

    }

    panel.replaceChildren();

    const heading = document.createElement("h3");

    const selectedDate = new Date(`${dateKey}T00:00:00`);

    heading.textContent = selectedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    panel.appendChild(heading);

    const tasksForDate = calendarTasks.filter(task =>
        getTaskDateKey(task.dueDate) === dateKey
    );

    if (tasksForDate.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No tasks scheduled for this date.";

        panel.appendChild(message);
        return;

    }

    tasksForDate.forEach(task => {

        const taskRow = document.createElement("p");

        taskRow.textContent =
            `${task.name || "Untitled Task"} | Priority: ${task.priority || "Medium"} | Status: ${task.status || "Pending"}`;

        panel.appendChild(taskRow);

    });

}


/* ========================================
   RENDER CALENDAR
   ======================================== */

function renderCalendar() {

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    calendarElements.month.textContent =
        currentDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    calendarElements.dates.replaceChildren();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const todayKey = getLocalDateKey(new Date());

    // Empty spaces before the first date.
    for (let i = 0; i < firstDay; i++) {

        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day calendar-empty";

        calendarElements.dates.appendChild(emptyCell);

    }

    // Actual dates.
    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(year, month, day);
        const dateKey = getLocalDateKey(date);

        const dayCell = document.createElement("div");
        dayCell.className = "calendar-day";

        if (dateKey === todayKey) {
            dayCell.classList.add("calendar-today");
        }

        if (dateKey === selectedDateKey) {
            dayCell.classList.add("selected");
        }

        const number = document.createElement("span");
        number.className = "calendar-day-number";
        number.textContent = day;

        dayCell.appendChild(number);

        const dayTasks = calendarTasks.filter(task =>
            getTaskDateKey(task.dueDate) === dateKey
        );

        // Colour the date according to its highest task priority.
        const priorityClass = getPriorityClass(dayTasks);

        if (priorityClass) {
            dayCell.classList.add(priorityClass);
        }

        if (dayTasks.length > 0) {

            dayCell.title = dayTasks
                .map(task => task.name || "Untitled Task")
                .join(", ");

        }

        dayCell.setAttribute("role", "button");
        dayCell.setAttribute("tabindex", "0");
        dayCell.setAttribute("aria-label", `Show tasks for ${dateKey}`);

        dayCell.addEventListener("click", () => {

            selectedDateKey = dateKey;

            renderCalendar();
            showSelectedDateTasks(dateKey);

        });

        dayCell.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();
                dayCell.click();

            }

        });

        calendarElements.dates.appendChild(dayCell);

    }

    renderCalendarLegend();

}


/* ========================================
   UPCOMING TASKS
   ======================================== */

function renderUpcomingTasks() {

    calendarElements.upcoming.replaceChildren();

    const todayKey = getLocalDateKey(new Date());

    const upcomingTasks = calendarTasks
        .filter(task => {

            const taskDate = getTaskDateKey(task.dueDate);

            return taskDate >= todayKey &&
                task.status !== "Completed";

        })
        .sort((a, b) => {

            return getTaskDateKey(a.dueDate)
                .localeCompare(getTaskDateKey(b.dueDate));

        })
        .slice(0, 10);

    if (upcomingTasks.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No upcoming tasks.";

        row.appendChild(cell);
        calendarElements.upcoming.appendChild(row);

        return;

    }

    upcomingTasks.forEach(task => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = task.name || "Untitled Task";

        const dateCell = document.createElement("td");
        dateCell.textContent = task.dueDate
            ? task.dueDate
            : "Not set";

        const priorityCell = document.createElement("td");
        priorityCell.textContent = task.priority || "Medium";

        const statusCell = document.createElement("td");
        statusCell.textContent = task.status || "Pending";

        row.append(
            nameCell,
            dateCell,
            priorityCell,
            statusCell
        );

        calendarElements.upcoming.appendChild(row);

    });

}


/* ========================================
   MONTH NAVIGATION
   ======================================== */

function showPreviousMonth() {

    currentDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
    );

    selectedDateKey = null;
    renderCalendar();

}


function showNextMonth() {

    currentDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        1
    );

    selectedDateKey = null;
    renderCalendar();

}


function showCurrentMonth() {

    currentDate = new Date();

    selectedDateKey = null;
    renderCalendar();

}


/* ========================================
   EVENT LISTENERS
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    calendarElements.previous?.addEventListener(
        "click",
        showPreviousMonth
    );

    calendarElements.next?.addEventListener(
        "click",
        showNextMonth
    );

    calendarElements.today?.addEventListener(
        "click",
        showCurrentMonth
    );

    loadCalendarTasks();

});
