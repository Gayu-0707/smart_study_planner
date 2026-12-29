
// =====================================
// SELECT HTML ELEMENTS
// =====================================

const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const filter = document.getElementById("filter");
const message = document.getElementById("message");
const emptyMessage = document.getElementById("empty-message");

const STORAGE_KEY = "smartStudyPlannerTasks";


// =====================================
// LOAD SAVED TASKS
// =====================================

let tasks = [];

try {

    const savedTasks = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (Array.isArray(savedTasks)) {

        tasks = savedTasks;

    }

} catch {

    tasks = [];

}


// =====================================
// SAVE TASKS IN LOCAL STORAGE
// =====================================

function saveTasks() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch {

        showMessage(
            "Browser storage is unavailable. Tasks may not be saved.",
            true
        );

        return false;

    }

}


// =====================================
// DISPLAY NOTIFICATION
// =====================================

let messageTimer;

function showMessage(text, isError = false) {

    clearTimeout(messageTimer);

    message.textContent = text;

    message.classList.toggle("error", isError);

    messageTimer = setTimeout(() => {

        message.textContent = "";

    }, 3500);

}


// =====================================
// ADD NEW TASK
// =====================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName =
        document.getElementById("task-name").value.trim();

    const subject =
        document.getElementById("subject").value.trim();

    const dueDate =
        document.getElementById("due-date").value;

    const priority =
        document.getElementById("priority").value;

    const notes =
        document.getElementById("notes").value.trim();


    // Form Validation

    if (!taskName || !subject || !dueDate || !priority) {

        showMessage(
            "Please fill in all required fields.",
            true
        );

        return;

    }


    // Create a Task Object

    const newTask = {

        id: Date.now().toString() +
            Math.random().toString(36).slice(2, 8),

        name: taskName,

        subject: subject,

        dueDate: dueDate,

        priority: priority,

        notes: notes,

        completed: false

    };


    // Add Task to Array

    tasks.push(newTask);


    // Save and Display

    const saved = saveTasks();

    taskForm.reset();

    filter.value = "all";

    displayTasks();

    updateDashboard();

    if (saved) {

        showMessage("Task added successfully!");

    }

});


// =====================================
// FORMAT DUE DATE
// =====================================

function formatDate(date) {

    const parts = date.split("-").map(Number);

    return new Date(

        parts[0],

        parts[1] - 1,

        parts[2]

    ).toLocaleDateString("en-GB", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


// =====================================
// DISPLAY TASKS
// =====================================

function displayTasks() {

    taskList.replaceChildren();

    const selectedFilter = filter.value;

    let filteredTasks = tasks;


    // Apply Selected Filter

    if (selectedFilter === "completed") {

        filteredTasks = tasks.filter(

            task => task.completed

        );

    } else if (selectedFilter === "pending") {

        filteredTasks = tasks.filter(

            task => !task.completed

        );

    }


    // Sort Tasks by Due Date

    filteredTasks = [...filteredTasks].sort(

        (a, b) => a.dueDate.localeCompare(b.dueDate)

    );


    // Display Empty Message

    emptyMessage.hidden = filteredTasks.length > 0;

    if (tasks.length === 0) {

        emptyMessage.textContent =
            "No study tasks yet. Add a task to get started!";

    } else {

        emptyMessage.textContent =
            "No tasks match the selected filter.";

    }


    // Create HTML for Each Task

    filteredTasks.forEach(function(task) {

        const template =
            document.getElementById("task-template");

        const clone =
            template.content.cloneNode(true);

        const card =
            clone.querySelector(".task-card");

        const priorityBadge =
            clone.querySelector(".priority-badge");

        const priorityClass =
            ["high", "medium", "low"].includes(
                task.priority.toLowerCase()
            )
                ? task.priority.toLowerCase()
                : "low";

        card.classList.add(priorityClass);

        priorityBadge.classList.add(priorityClass);

        priorityBadge.textContent = task.priority;


        // Task Details

        clone.querySelector(".task-title")
            .textContent = task.name;

        clone.querySelector(".task-subject")
            .textContent = task.subject;

        const timeElement =
            clone.querySelector(".task-date time");

        timeElement.dateTime = task.dueDate;

        timeElement.textContent =
            formatDate(task.dueDate);

        const notesElement =
            clone.querySelector(".task-notes");

        notesElement.textContent = task.notes;

        notesElement.hidden = !task.notes;


        // Completed Task

        const completeButton =
            clone.querySelector(".complete-btn");

        if (task.completed) {

            card.classList.add("done");

            completeButton.textContent = "Mark Pending";

        }

        completeButton.addEventListener("click", () => {

            toggleTask(task.id);

        });


        // Delete Task

        clone.querySelector(".delete-btn")
            .addEventListener("click", () => {

                deleteTask(task.id);

            });


        // Add Card to List

        taskList.appendChild(clone);

    });

}


// =====================================
// MARK TASK COMPLETED OR PENDING
// =====================================

function toggleTask(id) {

    const task = tasks.find(

        item => item.id === id

    );

    if (task) {

        task.completed = !task.completed;

        saveTasks();

        displayTasks();

        updateDashboard();

    }

}


// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {

    const confirmed = confirm(

        "Are you sure you want to delete this task?"

    );

    if (!confirmed) {

        return;

    }

    tasks = tasks.filter(

        task => task.id !== id

    );

    saveTasks();

    displayTasks();

    updateDashboard();

}


// =====================================
// UPDATE DASHBOARD STATISTICS
// =====================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(

        task => task.completed

    ).length;

    const pending = total - completed;

    let percentage = 0;

    if (total > 0) {

        percentage = Math.round(

            (completed / total) * 100

        );

    }


    // Update Counters

    document.getElementById("total-tasks")
        .textContent = total;

    document.getElementById("completed-tasks")
        .textContent = completed;

    document.getElementById("pending-tasks")
        .textContent = pending;


    // Update Progress Bar

    document.getElementById("study-progress")
        .value = percentage;

    document.getElementById("progress-percent")
        .textContent = percentage + "%";


    // Progress Message

    const progressMessage =
        document.getElementById("progress-message");

    if (total === 0) {

        progressMessage.textContent =
            "Add your first task to get started.";

    } else if (completed === total) {

        progressMessage.textContent =
            "Great work! You have completed all your tasks.";

    } else {

        progressMessage.textContent =
            "You have completed " +
            completed +
            " out of " +
            total +
            " study tasks.";

    }

}


// =====================================
// FILTER TASKS
// =====================================

filter.addEventListener("change", displayTasks);


// =====================================
// DISPLAY CURRENT DATE
// =====================================

const today = new Date();

const currentDate =
    document.getElementById("current-date");

const localDate =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

currentDate.dateTime = localDate;

currentDate.textContent = today.toLocaleDateString(

    "en-GB",

    {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }

);


// =====================================
// AUTOMATIC FOOTER YEAR
// =====================================

document.getElementById("year")
    .textContent = today.getFullYear();


// =====================================
// INITIALIZE APPLICATION
// =====================================

displayTasks();

updateDashboard();
