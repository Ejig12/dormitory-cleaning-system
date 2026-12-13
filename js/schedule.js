
const weekSelect = document.getElementById("weekSelect");
const startDateInput = document.getElementById("startDate");

const wednesdayStudents = document.getElementById("wednesdayStudents");
const saturdayStudents = document.getElementById("saturdayStudents");
const restingStudents = document.getElementById("restingStudents");

const wednesdayDate = document.getElementById("wednesdayDate");
const saturdayDate = document.getElementById("saturdayDate");
const scheduleMessage = document.getElementById("scheduleMessage");

const DEFAULT_START_DATE = "2026-12-14";

// Load registered students
let students = JSON.parse(
    localStorage.getItem("dormStudents")
) || [];

// Date functions
function parseDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function formatDate(date) {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

function addSixMonths(date) {
    const result = new Date(date);
    const originalDay = result.getDate();

    result.setDate(1);
    result.setMonth(result.getMonth() + 6);

    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate();

    result.setDate(Math.min(originalDay, lastDay));

    return result;
}

// Organize students by permanent group
function getGroups() {
    return {
        A: students.filter(student => student.group === "A"),
        B: students.filter(student => student.group === "B"),
        C: students.filter(student => student.group === "C")
    };
}

// Display students
function displayStudents(container, groupName, group) {
    container.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `Group ${groupName}`;
    container.appendChild(heading);

    group.forEach(student => {
        const card = document.createElement("div");
        card.className = "schedule-student";

        const name = document.createElement("p");
        name.textContent = student.name;

        const id = document.createElement("small");
        id.textContent = `Student ID: ${student.id}`;

        card.appendChild(name);
        card.appendChild(id);

        container.appendChild(card);
    });
}

// Clear schedule
function clearSchedule() {
    wednesdayStudents.innerHTML = "";
    saturdayStudents.innerHTML = "";
    restingStudents.innerHTML = "";

    wednesdayDate.textContent = "";
    saturdayDate.textContent = "";
}

// Generate available weeks
function generateWeeks() {
    const value = startDateInput.value;

    weekSelect.innerHTML = "";
    clearSchedule();

    if (!value) {
        scheduleMessage.textContent =
            "Please select a starting date.";
        return;
    }

    const startDate = parseDate(value);

    if (startDate.getDay() !== 1) {
        scheduleMessage.textContent =
            "Please choose a Monday as the starting date.";
        return;
    }

    const endDate = addSixMonths(startDate);

    let weekStart = new Date(startDate);
    let weekNumber = 1;

    while (weekStart < endDate) {
        const weekEnd = addDays(weekStart, 6);

        const lastDate = new Date(
            Math.min(
                weekEnd.getTime(),
                endDate.getTime() - 86400000
            )
        );

        const option = document.createElement("option");

        option.value = weekNumber;
        option.textContent =
            `Week ${weekNumber} (${formatDate(weekStart)} - ${formatDate(lastDate)})`;

        weekSelect.appendChild(option);

        weekStart = addDays(weekStart, 7);
        weekNumber++;
    }

    weekSelect.value = "1";

    showSchedule();
}

// Show weekly schedule
function showSchedule() {
    clearSchedule();

    if (students.length !== 6) {
        scheduleMessage.textContent =
            "Please register exactly 6 students first.";
        return;
    }

    const groups = getGroups();

    const validGroups =
        groups.A.length === 2 &&
        groups.B.length === 2 &&
        groups.C.length === 2;

    if (!validGroups) {
        scheduleMessage.textContent =
            "Each group must contain exactly 2 students. Please check student registrations.";
        return;
    }

    if (!startDateInput.value || !weekSelect.value) {
        return;
    }

    const startDate = parseDate(startDateInput.value);

    if (startDate.getDay() !== 1) {
        scheduleMessage.textContent =
            "Please choose a Monday as the starting date.";
        return;
    }

    const week = Number(weekSelect.value);

    if (!Number.isInteger(week) || week < 1) {
        return;
    }

    const weekStart = addDays(
        startDate,
        (week - 1) * 7
    );

    const wednesday = addDays(weekStart, 2);
    const saturday = addDays(weekStart, 5);

    const endDate = addSixMonths(startDate);

    // Rotation: A -> C -> B -> A
    const groupOrder = ["A", "B", "C"];

    const wednesdayIndex =
        (3 - ((week - 1) % 3)) % 3;

    const saturdayIndex =
        (wednesdayIndex + 1) % 3;

    const restingIndex =
        (wednesdayIndex + 2) % 3;

    const wednesdayGroup = groupOrder[wednesdayIndex];
    const saturdayGroup = groupOrder[saturdayIndex];
    const restingGroup = groupOrder[restingIndex];

    // Wednesday assignments
    if (wednesday < endDate) {
        displayStudents(
            wednesdayStudents,
            wednesdayGroup,
            groups[wednesdayGroup]
        );

        wednesdayDate.textContent =
            formatDate(wednesday);
    } else {
        wednesdayDate.textContent =
            "Outside schedule period";
    }

    // Saturday assignments
    if (saturday < endDate) {
        displayStudents(
            saturdayStudents,
            saturdayGroup,
            groups[saturdayGroup]
        );

        saturdayDate.textContent =
            formatDate(saturday);
    } else {
        saturdayDate.textContent =
            "Outside schedule period";
    }

    // Resting students
    displayStudents(
        restingStudents,
        restingGroup,
        groups[restingGroup]
    );

    const weekEnd = new Date(
        Math.min(
            addDays(weekStart, 6).getTime(),
            endDate.getTime() - 86400000
        )
    );

    scheduleMessage.textContent =
        `Week ${week}: ${formatDate(weekStart)} - ${formatDate(weekEnd)}`;
}

// Load saved starting date
startDateInput.value =
    localStorage.getItem("dormScheduleStart") ||
    DEFAULT_START_DATE;

// Save starting date when changed
startDateInput.addEventListener("change", () => {
    localStorage.setItem(
        "dormScheduleStart",
        startDateInput.value
    );

    generateWeeks();
});

// Change selected week
weekSelect.addEventListener("change", showSchedule);

// Initial setup
generateWeeks();
