
// Protect Manager Dashboard
const loggedInRole = localStorage.getItem("loggedInRole");

if (loggedInRole !== "manager") {
    window.location.replace("login.html");
    throw new Error("Unauthorized access. Manager login required.");
}

const totalStudents = document.getElementById("totalStudents");

const cleaningCount = document.getElementById("cleaningCount");
const restingCount = document.getElementById("restingCount");

const weekInformation = document.getElementById("weekInformation");
const dashboardMessage = document.getElementById("dashboardMessage");

const dashboardStudentTable =
    document.getElementById("dashboardStudentTable");

// Load students
const students = JSON.parse(
    localStorage.getItem("dormStudents")
) || [];

// Cleaning completion elements
const wednesdayCleaningInfo =
    document.getElementById("wednesdayCleaningInfo");

const saturdayCleaningInfo =
    document.getElementById("saturdayCleaningInfo");

const wednesdayStatus =
    document.getElementById("wednesdayStatus");

const saturdayStatus =
    document.getElementById("saturdayStatus");

const wednesdayCompleteBtn =
    document.getElementById("wednesdayCompleteBtn");

const saturdayCompleteBtn =
    document.getElementById("saturdayCompleteBtn");

// Load saved completion records
let completionRecords = JSON.parse(
    localStorage.getItem("dormCleaningCompletions")
) || {};

// Save completion records
function saveCompletionRecords() {
    localStorage.setItem(
        "dormCleaningCompletions",
        JSON.stringify(completionRecords)
    );
}

// Format a date as a stable storage key
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Update one cleaning duty

function updateCleaningStatus(date, group, statusElement, button) {
    const key = `${getDateKey(date)}_group_${group}`;

    // Read new-format records or preserve old completion records
    const legacyKey = getDateKey(date);

    let record = completionRecords[key];

    if (!record && completionRecords[legacyKey] === true) {
        record = {
            date: getDateKey(date),
            day: date.toLocaleDateString("en-US", {
                weekday: "long"
            }),
            group: group,
            students: students
                .filter(student => student.group === group)
                .map(student => student.name),
            completed: true,
            completedOn: "Previously completed"
        };

        completionRecords[key] = record;
        saveCompletionRecords();
    }

    const completed = record?.completed === true;

    statusElement.textContent = completed
        ? "Completed"
        : "Pending";

    button.textContent = completed
        ? "Undo Completion"
        : "Mark as Completed";

    button.onclick = function() {
        if (record?.completed) {
            record.completed = false;
            record.completedOn = "";
        } else {
            record = {
                date: getDateKey(date),
                day: date.toLocaleDateString("en-US", {
                    weekday: "long"
                }),
                group: group,
                students: students
                    .filter(student => student.group === group)
                    .map(student => student.name),
                completed: true,
                completedOn: new Date().toLocaleString()
            };
        }

        completionRecords[key] = record;

        saveCompletionRecords();

        updateCleaningStatus(
            date,
            group,
            statusElement,
            button
        );

        displayCleaningHistory();
    };
}

// Display cleaning history
function displayCleaningHistory() {
    const historyTable =
        document.getElementById("cleaningHistoryTable");

    const historyMessage =
        document.getElementById("historyMessage");

    if (!historyTable || !historyMessage) return;

    historyTable.innerHTML = "";

    const records = Object.values(completionRecords)
        .filter(record =>
            record && typeof record === "object" && record.date
        )
        .sort((a, b) => b.date.localeCompare(a.date));

    if (records.length === 0) {
        historyMessage.textContent =
            "No cleaning history available yet.";

        return;
    }

    historyMessage.textContent =
        `Total recorded cleaning duties: ${records.length}`;

    records.forEach(record => {
        const row = document.createElement("tr");

        const values = [
            record.date,
            record.day || "Unknown",
            `Group ${record.group || "Unknown"}`,
            Array.isArray(record.students)
                ? record.students.join(", ")
                : "Not recorded",
            record.completed ? "Completed" : "Pending",
            record.completedOn || "Not completed"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        historyTable.appendChild(row);
    });
}


// Load starting date
const DEFAULT_START_DATE = "2026-12-14";

const savedStartDate =
    localStorage.getItem("dormScheduleStart") ||
    DEFAULT_START_DATE;

// Date functions
function parseDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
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

function formatDate(date) {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Find the current schedule week
function getCurrentWeek() {
    const startDate = parseDate(savedStartDate);
    const endDate = addSixMonths(startDate);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (today >= endDate) {
        return null;
    }

    if (today < startDate) {
        return 1;
    }

    const difference =
        today.getTime() - startDate.getTime();

    return Math.floor(
        difference / (7 * 24 * 60 * 60 * 1000)
    ) + 1;
}

// Get weekly groups
function getWeeklyGroups(week) {
    const groupOrder = ["A", "B", "C"];

    const wednesdayIndex =
        (3 - ((week - 1) % 3)) % 3;

    const saturdayIndex =
        (wednesdayIndex + 1) % 3;

    const restingIndex =
        (wednesdayIndex + 2) % 3;

    return {
        wednesday: groupOrder[wednesdayIndex],
        saturday: groupOrder[saturdayIndex],
        resting: groupOrder[restingIndex]
    };
}

// Display student table
function displayStudents(weeklyGroups) {
    dashboardStudentTable.innerHTML = "";

    students.forEach(student => {
        const row = document.createElement("tr");

        let status = "Not Assigned";

        if (weeklyGroups && ["A", "B", "C"].includes(student.group)) {
            if (
                student.group === weeklyGroups.wednesday ||
                student.group === weeklyGroups.saturday
            ) {
                status = "Cleaning";
            } else if (student.group === weeklyGroups.resting) {
                status = "Resting";
            }
        }

        const values = [
            student.id,
            student.name,
            student.room,
            student.group ? `Group ${student.group}` : "Not Assigned",
            status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        dashboardStudentTable.appendChild(row);
    });
}

// Update dashboard
function updateDashboard() {
    const week = getCurrentWeek();

    totalStudents.textContent = students.length;

    if (!week) {
        cleaningCount.textContent = "0";
        restingCount.textContent = "0";

        weekInformation.textContent =
            "The six-month schedule has ended.";

        dashboardMessage.textContent =
            "Please choose a new starting date on the Schedule page.";

        displayStudents(null);
        return;
    }

    const weeklyGroups = getWeeklyGroups(week);

    const cleaningStudents = students.filter(student =>
        student.group === weeklyGroups.wednesday ||
        student.group === weeklyGroups.saturday
    );

    const restingStudents = students.filter(student =>
        student.group === weeklyGroups.resting
    );

    cleaningCount.textContent = cleaningStudents.length;
    restingCount.textContent = restingStudents.length;

    const startDate = parseDate(savedStartDate);
    const weekStart = addDays(startDate, (week - 1) * 7);

    const wednesday = addDays(weekStart, 2);
    const saturday = addDays(weekStart, 5);

    weekInformation.textContent =
        `Week ${week} | Wednesday: ${formatDate(wednesday)} (Group ${weeklyGroups.wednesday}) | Saturday: ${formatDate(saturday)} (Group ${weeklyGroups.saturday})`;

    if (students.length !== 6) {
        dashboardMessage.textContent =
            "Please register exactly 6 students for a complete schedule.";
    } else if (
        cleaningStudents.length !== 4 ||
        restingStudents.length !== 2
    ) {
        dashboardMessage.textContent =
            "Please check group assignments. Each group must have 2 students.";
    } else {
        dashboardMessage.textContent =
            "Your weekly cleaning schedule is ready!";
    }

    displayStudents(weeklyGroups);


wednesdayCleaningInfo.textContent =
    `${formatDate(wednesday)} - Group ${weeklyGroups.wednesday}`;

saturdayCleaningInfo.textContent =
    `${formatDate(saturday)} - Group ${weeklyGroups.saturday}`;

updateCleaningStatus(
    wednesday,
    weeklyGroups.wednesday,
    wednesdayStatus,
    wednesdayCompleteBtn
);

updateCleaningStatus(
    saturday,
    weeklyGroups.saturday,
    saturdayStatus,
    saturdayCompleteBtn
);

}

// Initialize dashboard
updateDashboard();

// Display cleaning history
displayCleaningHistory();
