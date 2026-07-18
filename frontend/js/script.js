

// Get JWT Token
const token = localStorage.getItem("token");

// Redirect if not logged in
if (!token) {
    window.location.href = "login.html";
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

            alert("Task Added Successfully!");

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

        const response = await fetch(`${BASE_URL}/tasks`, {

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        if (response.status === 401) {

            alert("Session Expired!");

            localStorage.removeItem("token");

            window.location.href = "login.html";

            return;

        }

        const tasks = await response.json();

        const taskList = document.getElementById("taskList");

        taskList.innerHTML = "";

        if (tasks.length === 0) {

            taskList.innerHTML = "<h3>No Tasks Available</h3>";
            return;

        }

        tasks.forEach(task => {

            taskList.innerHTML += `

                <div class="task-card">

                    <h3>${task.title}</h3>

                    <p><b>Status:</b> ${task.status}</p>

                    <p><b>Priority:</b> ${task.priority}</p>

                    <p><b>Category:</b> ${task.category}</p>

                    <p><b>Due Date:</b> ${task.due_date}</p>

                    <div class="task-actions">

    <div class="task-actions">

    ${
        task.status !== "Completed"
        ? `<button onclick="completeTask(${task.id})">
                Complete
           </button>`
        : ""
    }

    <button onclick="editTask(
        ${task.id},
        '${task.title}',
        '${task.due_date}',
        '${task.priority}',
        '${task.category}',
        '${task.status}'
    )">
        Edit
    </button>

    <button onclick="deleteTask(${task.id})">
        Delete
    </button>

</div>

                </div>

                <hr>

            `;

        });

    } catch (error) {

        console.error(error);

        alert("Unable to load tasks");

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

            alert(data.message);

            loadTasks();

        } else {

            alert(data.detail);

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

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

            alert("Task Updated Successfully!");

            loadTasks();

        } else {

            alert(data.detail);

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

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

            alert(data.message);

            loadTasks();

        } else {

            alert(data.detail);

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

    }

}

// Logout

function logout() {

    localStorage.removeItem("token");

    alert("Logged Out Successfully!");

    window.location.href = "login.html";

}

// Load Tasks Automatically


loadTasks();