
const loginForm = document.getElementById("loginForm");

const message = document.getElementById("loginMessage");

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const role = document.getElementById("role").value;

    const username = document.getElementById("username").value;

    const password = document.getElementById("password").value;

    if (role === "") {
        message.textContent = "Please select your role.";
        return;
    }

    if (username.trim() === "" || password === "") {
        message.textContent = "Please fill in all fields.";
        return;
    }

    message.textContent =
        "Form completed! Authentication will be added later.";

});
