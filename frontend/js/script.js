

// Get JWT Token
const token = localStorage.getItem("token");

// Redirect if not logged in
if (!token) {
    window.location.href = "login.html";
}

// Escape user text before putting it into HTML, so a task title like
// "<b>hi</b>" is shown as text instead of running as markup (XSS safety).
function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

// Remember loaded tasks by id so the Edit button can open a task
// without embedding the whole task object inside an onclick attribute.
let tasksById = {};

function openModalById(taskId) {
    openModal(tasksById[taskId]);
}

// Toast Notification
function showToast(message, type = "success") {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.className = `toast show ${type}`;

    setTimeout(() => {

        toast.className = "toast";

    }, 3000);

}

function toggleLoader(show) {
    const loader = document.getElementById("loader");

    if (!loader) return;

    loader.classList.toggle("show", show);
}

function openModal(task){

    document.getElementById("editTaskId").value = task.id;
    document.getElementById("editTitle").value = task.title;
    document.getElementById("editDueDate").value = task.due_date || "";
    document.getElementById("editPriority").value = task.priority;
    document.getElementById("editCategory").value = task.category;
    document.getElementById("editStatus").value = task.status;

    document.getElementById("editModal").classList.add("show");

}

function closeModal(){

    document.getElementById("editModal").classList.remove("show");

}

// Dark Mode
function toggleTheme() {

    document.body.classList.toggle("dark");

    const themeButton = document.getElementById("themeToggle");

    if (document.body.classList.contains("dark")) {

        localStorage.setItem("theme", "dark");

        themeButton.textContent = "☀️";

    } else {

        localStorage.setItem("theme", "light");

        themeButton.textContent = "🌙";

    }

}

// Create Task

async function createTask() {

    const title = document.getElementById("title").value.trim();
    const due_date = document.getElementById("due_date").value || null;
    const priority = document.getElementById("priority").value;
    const category = document.getElementById("category").value;

    if (title === "") {
        alert("Please enter a task title.");
        return;
    }

    try {

        const response = await fetch(`${BASE_URL}/tasks?limit=100`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                title,
                due_date,
                priority,
                category
            })

        });

        const data = await response.json();

        if (response.ok) {

           showToast("Task Added Successfully!", "success");

            // Clear form
            document.getElementById("title").value = "";
            document.getElementById("due_date").value = "";
            document.getElementById("priority").value = "Medium";
            document.getElementById("category").value = "General";

            loadTasks();

        } else {

            alert(data.detail);

        }

    } catch (error) {

        console.error(error);
        alert("Server Error");

    }

}

// Load Tasks

async function loadTasks() {

    try {

        toggleLoader(true);
        const response = await fetch(`${BASE_URL}/tasks?limit=100`, {

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        if (response.status === 401) {

            alert("Session Expired!");

            localStorage.removeItem("token");

            window.location.href = "login.html";

            toggleLoader(false);

            return;

        }

   const tasks = await response.json();

// Search Tasks
const searchText = document.getElementById("searchTask")
    ? document.getElementById("searchTask").value.toLowerCase()
    : "";

const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchText)
);
// Status Filter
const selectedStatus = document.getElementById("statusFilter")
    ? document.getElementById("statusFilter").value
    : "All";

const finalTasks = filteredTasks.filter(task => {
    if (selectedStatus === "All") {
        return true;
    }

    return task.status === selectedStatus;
});

// Priority Filter
const selectedPriority = document.getElementById("priorityFilter")
    ? document.getElementById("priorityFilter").value
    : "All";

const displayTasks = finalTasks.filter(task => {
    if (selectedPriority === "All") {
        return true;
    }

    return task.priority === selectedPriority;
});

// Dashboard Statistics
const total = displayTasks.length;
const completed = displayTasks.filter(
    task => task.status === "Completed"
).length;
const pending = total - completed;

// Update Dashboard
document.getElementById("totalTasks").textContent = total;
document.getElementById("pendingTasks").textContent = pending;
document.getElementById("completedTasks").textContent = completed;

// Update Progress
const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const taskList = document.getElementById("taskList");

if (progressBar) {
    progressBar.style.width = progress + "%";
}

if (progressText) {
    progressText.textContent = progress + "% Completed";
}

taskList.innerHTML = "";

if (displayTasks.length === 0) {

    taskList.innerHTML = "<h3>No Tasks Available</h3>";
      toggleLoader(false);

    return;

}

tasksById = {};
displayTasks.forEach(task => {
    tasksById[task.id] = task;

    let priorityColor = "#22c55e";

    if (task.priority === "High") {
        priorityColor = "#ef4444";
    }
    else if (task.priority === "Medium") {
        priorityColor = "#f59e0b";
    }

    const statusColor =
        task.status === "Completed"
        ? "#16a34a"
        : "#2563eb";

    taskList.innerHTML += `

<div class="task-card">

    <div class="task-header">

        <h3>${escapeHtml(task.title)}</h3>

        <span
            class="priority-badge"
            style="background:${priorityColor};">

            ${escapeHtml(task.priority)}

        </span>

    </div>

    <div class="task-info">

        <p><strong>📅 Due:</strong> ${escapeHtml(task.due_date || "No due date")}</p>

        <p><strong>📂 Category:</strong> ${escapeHtml(task.category)}</p>

        <p>

            <strong>Status:</strong>

            <span style="color:${statusColor};font-weight:bold;">

                ${escapeHtml(task.status)}

            </span>

        </p>

    </div>

    <div class="task-actions">

        ${
            task.status !== "Completed"

            ? `<button class="complete-btn" onclick="completeTask(${task.id})">
                    ✔ Complete
               </button>`

            : ""
        }
<button
    class="edit-btn"
    onclick="openModalById(${task.id})">
    ✏ Edit
</button>

        <button
    class="delete-btn"
    onclick="openDeleteModal(${task.id})">
    🗑 Delete
</button>
    </div>

</div>

`;

});
toggleLoader(false);
        } catch (error) {
         toggleLoader(false);

        console.error(error);

        showToast("Unable to load tasks", "error");

    }

}

// Delete Task

async function confirmDelete() {

    const taskId = document.getElementById("deleteTaskId").value;

    try {

        const response = await fetch(`${BASE_URL}/tasks/${taskId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {

            closeDeleteModal();
            showToast(data.message, "success");
            loadTasks();

        } else {

            showToast(data.detail, "error");

        }

    } catch (error) {

        console.error(error);
        showToast("Server Error", "error");

    }

}


async function saveTask() {

    const id = document.getElementById("editTaskId").value;

    const updatedTask = {
        title: document.getElementById("editTitle").value,
        due_date: document.getElementById("editDueDate").value || null,
        priority: document.getElementById("editPriority").value,
        category: document.getElementById("editCategory").value,
        status: document.getElementById("editStatus").value
    };

    try {

        const response = await fetch(`${BASE_URL}/tasks/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(updatedTask)
        });

        const data = await response.json();

        if (response.ok) {

            closeModal();
            showToast("Task Updated Successfully!", "success");
            loadTasks();

        } else {

            showToast(data.detail || "Update Failed", "error");

        }

    } catch (error) {

        console.error(error);
        showToast("Server Error", "error");

    }

}


async function completeTask(taskId) {

    try {

        const response = await fetch(
            `${BASE_URL}/tasks/${taskId}/complete`,
            {
                method: "PUT",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {

            showToast(data.message, "success");

            loadTasks();

        } else {

            showToast(data.detail, "error");

        }

    } catch (error) {

        console.error(error);

        showToast("Server Error", "error");

    }

}

// Logout

function logout() {

    localStorage.removeItem("token");

    showToast("Logged Out Successfully!", "success");

    window.location.href = "login.html";

}


const priorityFilter = document.getElementById("priorityFilter");

if (priorityFilter) {
    priorityFilter.addEventListener("change", loadTasks);
}

const statusFilter = document.getElementById("statusFilter");

if (statusFilter) {
    statusFilter.addEventListener("change", loadTasks);
}

// Live Search
const searchInput = document.getElementById("searchTask");

if (searchInput) {
    searchInput.addEventListener("keyup", loadTasks);
}

// Load Tasks Automatically
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {

    document.body.classList.add("dark");

    document.getElementById("themeToggle").textContent = "☀️";

}

loadTasks();

function openDeleteModal(taskId){

    document.getElementById("deleteTaskId").value = taskId;

    document.getElementById("deleteModal").classList.add("show");

}

function closeDeleteModal(){

    document.getElementById("deleteModal").classList.remove("show");

}