async function loginUser() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const formData = new URLSearchParams();
    formData.append("username", email);   // OAuth2 expects username
    formData.append("password", password);

    try {

        const response = await fetch(`${BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok) {

            localStorage.setItem("token", data.access_token);

            alert("Login Successful!");

            window.location.href = "index.html";

        } else {

            alert(data.detail);

        }

    } catch (error) {

        console.error(error);
        alert("Server Error");

    }
}