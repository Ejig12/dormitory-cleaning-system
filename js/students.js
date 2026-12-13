
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const studentMessage = document.getElementById("studentMessage");
const studentCount = document.getElementById("studentCount");

let students = JSON.parse(
    localStorage.getItem("dormStudents")
) || [];

// Assign groups to existing students if they don't have one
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

// Save students
function saveStudents() {
    localStorage.setItem(
        "dormStudents",
        JSON.stringify(students)
    );
}

// Display students
function displayStudents() {
    studentTable.innerHTML = "";

    students.forEach((student, index) => {
        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.room
        ];

        values.forEach(value => {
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

    studentCount.textContent =
        `Students: ${students.length} / 6`;
}

// Register student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const room = document.getElementById("roomNumber").value.trim();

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
        studentMessage.textContent =
            "All groups are full!";
        return;
    }

    students.push({
        name: name,
        id: id,
        room: room,
        group: availableGroup
    });

    saveStudents();

    studentMessage.textContent =
        `Student registered successfully! Assigned to Group ${availableGroup}.`;

    studentForm.reset();

    displayStudents();
});

// Delete student
function deleteStudent(index) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students.splice(index, 1);

    saveStudents();

    studentMessage.textContent =
        "Student deleted successfully!";

    displayStudents();
}

// Initialize
assignMissingGroups();
displayStudents();
