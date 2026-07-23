

// Get JWT Token
const token = localStorage.getItem("token");

// Redirect if not logged in
if (!token) {
    window.location.href = "login.html";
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

// Create Task

async function createTask() {

    const title = document.getElementById("title").value.trim();
    const due_date = document.getElementById("due_date").value;
    const priority = document.getElementById("priority").value;
    const category = document.getElementById("category").value;

    if (title === "") {
        alert("Please enter a task title.");
        return;
    }

    try {

        const response = await fetch(`${BASE_URL}/tasks`, {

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
        const response = await fetch(`${BASE_URL}/tasks`, {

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

displayTasks.forEach(task => {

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

        <h3>${task.title}</h3>

        <span
            class="priority-badge"
            style="background:${priorityColor};">

            ${task.priority}

        </span>

    </div>

    <div class="task-info">

        <p><strong>📅 Due:</strong> ${task.due_date}</p>

        <p><strong>📂 Category:</strong> ${task.category}</p>

        <p>

            <strong>Status:</strong>

            <span style="color:${statusColor};font-weight:bold;">

                ${task.status}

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
<button class="edit-btn" onclick="editTask(
            ${task.id},
            '${task.title}',
            '${task.due_date}',
            '${task.priority}',
            '${task.category}',
            '${task.status}'
        )">

            ✏ Edit

        </button>

        <button class="delete-btn" onclick="deleteTask(${task.id})">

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

async function deleteTask(taskId) {

    const confirmDelete = confirm("Delete this task?");

    if (!confirmDelete) return;

    try {

        const response = await fetch(`${BASE_URL}/tasks/${taskId}`, {

            method: "DELETE",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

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

// Edit Task

async function editTask(id, title, due_date, priority, category, status) {

    const newTitle = prompt("Task Title", title);
    if (newTitle === null) return;

    const newDueDate = prompt("Due Date (YYYY-MM-DD)", due_date);
    if (newDueDate === null) return;

    const newPriority = prompt("Priority", priority);
    if (newPriority === null) return;

    const newCategory = prompt("Category", category);
    if (newCategory === null) return;

    const newStatus = prompt("Status", status);
    if (newStatus === null) return;

    try {

        const response = await fetch(`${BASE_URL}/tasks/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                title: newTitle,
                due_date: newDueDate,
                priority: newPriority,
                category: newCategory,
                status: newStatus
            })

        });

        const data = await response.json();

        if (response.ok) {

            showToast("Task Updated Successfully!", "success");

            loadTasks();

        } else {

           showToast(data.message, "success");

        }

    } catch (error) {

        console.error(error);

        showToast("Session Expired!", "warning");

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


loadTasks();