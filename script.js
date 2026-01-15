// Store all sprints
let sprintHistory = [];

// Create the chart AFTER the page loads
const ctx = document.getElementById("speedChart").getContext("2d");

const speedChart = new Chart(ctx, {
    type: "line",
    data: {
        labels: [],
        datasets: [{
            label: "Speed (mph)",
            data: [],
            borderWidth: 2,
            fill: false
        }]
    },
    options: {
        scales: {
            y: {
                beginAtZero: true
            }
        }
    }
});

function setPreset(distance, unit) {
    document.getElementById("distance").value = distance;
    document.getElementById("unit").value = unit;
}

function logSprint(distanceMeters, timeSeconds) {

    // Calculate speed
    let speedMps = distanceMeters / timeSeconds;
    let speedMph = speedMps * 2.23694;

    // Save sprint
    sprintHistory.push({
        distance: distanceMeters.toFixed(2),
        time: timeSeconds.toFixed(2),
        speed: speedMph.toFixed(2)
    });

    // Update UI
    document.getElementById("result").innerText =
        `Average speed: ${speedMph.toFixed(2)} mph`;

    updateHistoryTable();

    speedChart.data.labels.push("Sprint " + sprintHistory.length);
    speedChart.data.datasets[0].data.push(speedMph);
    speedChart.update();
}

function fakeBluetoothPacket() {
    let distanceMeters = 40 * 0.9144;
    let timeSeconds = Number(
        (Math.random() * (5.5 - 4.2) + 4.2).toFixed(2)
    );

    logSprint(distanceMeters, timeSeconds);
}

function calculateSpeed() {
    let distance = Number(document.getElementById("distance").value);
    let time = Number(document.getElementById("time").value);
    let unit = document.getElementById("unit").value;

    if (isNaN(time) || time <= 0 || isNaN(distance) || distance <= 0) {
        document.getElementById("result").innerText =
            "Please enter valid distance and time.";
        return;
    }

    if (unit === "yards") {
        distance *= 0.9144;
    }

    logSprint(distance, time);

    updateSessionSummary();
}

function updateSessionSummary() {
    if(SprintHistory === 0)
        return;

    let totalSprints = sprintHistory.length;

    let totalSpeed = 0;
    let maxSpeed = 0;
    let totalDistance = 0;

    for (let sprint of sprintHistory) {
        let speed = Number(sprint.speed);
        let distance = Number(sprint.distance);

        totalSpeed += speed;
        totalDistance += distance;

        if (speed > maxSpeed) {
            maxSpeed = speed;
        }

    }

    let averageSpeed = totalSpeed / totalSprints;

    document.getElementById("totalSprints").innerText =
        `Total Sprints: ${totalSprints}`;

    document.getElementById("fastestSprint").innerText =
        `Fastest Speed: ${maxSpeed.toFixed(2)} mph`;

    document.getElementById("averageSpeed").innerText =
        `Average Speed: ${averageSpeed.toFixed(2)} mph`;

    document.getElementById("totalDistance").innerText =
        `Total Distance: ${totalDistance.toFixed(2)} m`;
    }

function logSprint(distanceMeters, timeSeconds) {

    let speedMetersPerSec = distanceMeters / timeSeconds;
    let speedMph = speedMetersPerSec * 2.23694;

    let timestamp = new Date().toLocaleString("en-US", {
        dateStyle: "short",
        timeStyle: "medium"
        });

    sprintHistory.push({
        distance: distanceMeters.toFixed(2),
        time: timeSeconds.toFixed(2),
        speed: speedMph.toFixed(2),
        timestamp: timestamp
    });

    document.getElementById("result").innerText =
        `Average speed: ${speedMph.toFixed(2)} mph`;

    speedChart.data.labels.push("Sprint " + sprintHistory.length);
    speedChart.data.datasets[0].data.push(speedMph);
    speedChart.update();
}




function updateHistoryTable() {
    let tableBody = document.getElementById("historyTable");
    tableBody.innerHTML = "";

    for (let sprint of sprintHistory) {
        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${sprint.timestamp}</td>
            <td>${sprint.distance}</td>
            <td>${sprint.time}</td>
            <td>${sprint.speed}</td>
        `;

        tableBody.appendChild(row);
    }
}


function exportSprintData() {
    if (sprintHistory.length === 0) {
        alert("No sprint data to export.");
        return;
    }

    // CSV header
    let csvContent = "Date, Time, Distance(m), Time(s), Speed(mph)\n";

    // Add each sprint row
    sprintHistory.forEach(sprint => {
        csvContent += `${sprint.timestamp},${sprint.distance},${sprint.time},${sprint.speed}\n`;
    });


    // Create a downloadable file
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    // Create temporary download link
    const a = document.createElement("a");
    a.href = url;
    a.download = "Sprint Data.csv";
    a.click();

    // Clean up
    URL.revokeObjectURL(url);
}

function endSession() {
    if (sprintHistory.length === 0) {
        alert("No data in session.");
        return;
    }

    let totalSprints = sprintHistory.length;
    let maxSpeed = 0;
    let totalSpeed = 0;
    let totalDistance = 0;

    for (let sprint of sprintHistory) {
        let speed = Number(sprint.speed);
        let distance = Number(sprint.distance);

        totalSpeed += speed;
        totalDistance += distance;

        if (speed > maxSpeed) {
            maxSpeed = speed;
        }
    }

    let averageSpeed = totalSpeed / totalSprints;

    const displayElement = document.getElementById("message-display");

    //displays session summary on page
    displayElement.innerText = (
                                    "Session Summary\n\n" +
                                    `Total Sprints: ${totalSprints}\n` +
                                    `Fastest Speed: ${maxSpeed.toFixed(2)} mph\n` +
                                    `Average Speed: ${averageSpeed.toFixed(2)} mph\n` +
                                    `Total Distance: ${totalDistance.toFixed(2)} m`
                               );
    resetSession();
}

function resetSession(){
    //resets the history
    sprintHistory = [];

    //resets the graph
    let tableBody = document.getElementById("historyTable");
        if (tableBody) {
            tableBody.innerHTML = "";
        }

    document.getElementById("result").innerText = "";

    speedChart.data.labels = [];
    speedChart.data.datasets[0].data = [];
    speedChart.update();
}



