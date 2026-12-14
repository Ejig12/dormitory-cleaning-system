
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const studentMessage = document.getElementById("studentMessage");
const studentCount = document.getElementById("studentCount");

let students = JSON.parse(
    localStorage.getItem("dormStudents")
) || [];

function saveStudents() {
    localStorage.setItem("dormStudents", JSON.stringify(students));
}

function assignMissingGroups() {
    const groups = ["A", "B", "C"];

    students.forEach(student => {
        if (!groups.includes(student.group)) {
            const availableGroup = groups.find(group =>
                students.filter(s => s.group === group).length < 2
            );

            if (availableGroup) {
                student.group = availableGroup;
            }
        }
    });

    saveStudents();
}

function displayStudents() {
    studentTable.innerHTML = "";

    students.forEach((student, index) => {
        const row = document.createElement("tr");

        [student.id, student.name, student.room].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteStudent(index);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        studentTable.appendChild(row);
    });

    studentCount.textContent = `Students: ${students.length} / 6`;
}

studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const room = document.getElementById("roomNumber").value.trim();
    const password = document.getElementById("studentPassword").value;

    if (!name || !id || !room || !password) {
        studentMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (password.length < 4) {
        studentMessage.textContent =
            "Password must contain at least 4 characters.";
        return;
    }

    if (students.length >= 6) {
        studentMessage.textContent =
            "Maximum of 6 students reached!";
        return;
    }

    const exists = students.some(student =>
        student.id.toLowerCase() === id.toLowerCase()
    );

    if (exists) {
        studentMessage.textContent =
            "This student ID already exists!";
        return;
    }

    const groups = ["A", "B", "C"];

    const availableGroup = groups.find(group =>
        students.filter(student => student.group === group).length < 2
    );

    if (!availableGroup) {
        studentMessage.textContent = "All groups are full!";
        return;
    }

    students.push({
        name: name,
        id: id,
        room: room,
        password: password,
        group: availableGroup
    });

    saveStudents();

    studentMessage.textContent =
        `Student registered successfully! Assigned to Group ${availableGroup}.`;

    studentForm.reset();
    displayStudents();
});

function deleteStudent(index) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students.splice(index, 1);
    saveStudents();

    studentMessage.textContent = "Student deleted successfully!";
    displayStudents();
}

assignMissingGroups();
displayStudents();

// Reset forgotten password
const resetPasswordForm = document.getElementById("resetPasswordForm");

if (resetPasswordForm) {
    resetPasswordForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const id = document.getElementById("resetStudentId").value.trim();
        const newPassword = document.getElementById("newPassword").value;
        const resetMessage = document.getElementById("resetMessage");

        const student = students.find(s =>
            s.id.toLowerCase() === id.toLowerCase()
        );

        if (!student) {
            resetMessage.textContent = "Student ID not found!";
            return;
        }

        student.password = newPassword;

        saveStudents();

        resetMessage.textContent =
            "Password reset successfully! You can now log in.";

        resetPasswordForm.reset();
    });
}
