
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");

// Change this to the actual ID of your Manager.
const MANAGER_STUDENT_ID = "nsr/572/17";

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const students = JSON.parse(
        localStorage.getItem("dormStudents")
    ) || [];

    if (!username || !password) {
        message.textContent = "Please fill in all fields.";
        return;
    }

    const student = students.find(person =>
        person.id.toLowerCase() === username.toLowerCase()
    );

    if (!student || !student.password ||
        student.password !== password) {
        message.textContent = "Invalid Student ID or password.";
        return;
    }

    // Save the logged-in student's ID.
    localStorage.setItem("loggedInStudentId", student.id);

    // The Manager is also a student.
    if (
        student.id.toLowerCase() ===
        MANAGER_STUDENT_ID.toLowerCase()
    ) {
        localStorage.setItem("loggedInRole", "manager");
        window.location.href = "manager-dashboard.html";
    } else {
        localStorage.setItem("loggedInRole", "student");
        window.location.href = "schedule.html";
    }
});
