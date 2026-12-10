
// 1. Student database

const students = [
    { name: "Taha Nabil Hamed Alshameri", tp: "TP196085" },
    { name: "Amadou Doudou Diaw", tp: "TP200453" },
    { name: "ESSLAM ABDUSSALAM SALEM EDDERWISH", tp: "TP200336" },
    { name: "Abdoul Aziz Dabakh Cisse", tp: "TP196090" },
    { name: "Huang Ming Jun", tp: "TP185092" },
    { name: "Ahmed Manea Saleh Salem Bin Dahloos", tp: "TP154852" },
    { name: "Ariq Nur Hadi", tp: "TP198516" },
    { name: "Nawaf Ahmed Hasan Alrubaidi Almasaabi", tp: "TP200183" },
    { name: "Ahmed Moqbel", tp: "TP195759" },
    { name: "MOHAMMED AWADH ABD AL-SADI", tp: "TP200619" }
];


// 2. Select HTML elements

const form = document.getElementById("pair-form");
const tpInput = document.getElementById("tp-number");
const message = document.getElementById("message");
const resultSection = document.getElementById("result-section");
const partnerResult = document.getElementById("partner-result");
const groupsContainer = document.getElementById("groups-container");
const pairCounter = document.getElementById("pair-counter");


// 3. Load saved pairs from localStorage

const STORAGE_KEY = "studentPairs";

let pairs = [];

try {
    const savedPairs = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    );

    if (Array.isArray(savedPairs)) {
        pairs = savedPairs;
    }
} catch (error) {
    pairs = [];
}


// 4. Find whether a student is already paired

function findExistingPair(tp) {

    return pairs.find(pair =>
        pair.student1.tp === tp ||
        pair.student2.tp === tp
    );

}


// 5. Display all created pairs

function displayPairs() {

    groupsContainer.innerHTML = "";

    pairCounter.textContent =
        `${pairs.length} / 5 pairs created`;

    if (pairs.length === 0) {

        groupsContainer.innerHTML =
            '<p class="empty-message">No pairs have been created yet.</p>';

        return;
    }

    pairs.forEach((pair, index) => {

        const group = document.createElement("div");
        group.className = "group";

        const title = document.createElement("h3");
        title.textContent = `Pair ${index + 1}`;

        const student1 = document.createElement("p");
        student1.textContent =
            `${pair.student1.name} (${pair.student1.tp})`;

        const student2 = document.createElement("p");
        student2.textContent =
            `${pair.student2.name} (${pair.student2.tp})`;

        group.append(title, student1, student2);

        groupsContainer.appendChild(group);

    });

}


// 6. Save pairs permanently in this browser

function savePairs() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(pairs)
    );

}


// 7. Find a random partner

function createPair(student) {

    // Get all students who haven't been paired yet

    const availableStudents = students.filter(otherStudent => {

        return !findExistingPair(otherStudent.tp);

    });

    // Exclude the current student

    const possiblePartners = availableStudents.filter(otherStudent => {

        return otherStudent.tp !== student.tp;

    });

    // Check whether a partner is available

    if (possiblePartners.length === 0) {

        message.textContent =
            "No available partner found. All students are paired.";

        message.className = "message error";

        return;

    }

    // Select a random partner

    const randomIndex = Math.floor(
        Math.random() * possiblePartners.length
    );

    const partner = possiblePartners[randomIndex];

    // Create a new pair

    const newPair = {
        student1: student,
        student2: partner
    };

    pairs.push(newPair);

    // Save and display the new pair

    savePairs();

    displayPairs();

    // Display the result

    showPartner(student, partner);

}


// 8. Display the student's partner

function showPartner(student, partner) {

    resultSection.classList.remove("hidden");

    partnerResult.innerHTML = "";

    const box = document.createElement("div");
    box.className = "partner-box";

    const heading = document.createElement("h3");
    heading.textContent = "Congratulations! 🎉";

    const studentInfo = document.createElement("p");
    studentInfo.textContent =
        `You: ${student.name} (${student.tp})`;

    const partnerInfo = document.createElement("p");
    partnerInfo.textContent =
        `Your partner: ${partner.name} (${partner.tp})`;

    box.append(heading, studentInfo, partnerInfo);

    partnerResult.appendChild(box);

}


// 9. Handle form submission

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const enteredTP = tpInput.value.trim().toUpperCase();

    // Check whether the TP number exists

    const student = students.find(student => {

        return student.tp === enteredTP;

    });

    // If the TP number is incorrect

    if (!student) {

        message.textContent =
            "Invalid TP number! Please check your number and try again.";

        message.className = "message error";

        resultSection.classList.add("hidden");

        tpInput.focus();

        return;
    }

    // Check whether the student has already been paired

    const existingPair = findExistingPair(student.tp);

    if (existingPair) {

        const partner =
            existingPair.student1.tp === student.tp
                ? existingPair.student2
                : existingPair.student1;

        message.textContent =
            `You have already been paired with ${partner.name} (${partner.tp}). You cannot enter again!`;

        message.className = "message error";

        resultSection.classList.add("hidden");

        tpInput.value = "";

        return;
    }

    // Check whether all pairs have been created

    if (pairs.length >= 5) {

        message.textContent =
            "All 5 pairs have already been created!";

        message.className = "message error";

        return;
    }

    // Create the random pair

    message.textContent =
        "Your partner has been selected successfully!";

    message.className = "message success";

    createPair(student);

    tpInput.value = "";

});


// 10. Display previously saved pairs when opening the page

displayPairs();



// 11. Reset all pairs with password protection

const resetButton = document.getElementById("reset-btn");

resetButton.addEventListener("click", function() {

    const password = prompt("Enter the password to reset all pairs:");

    if (password === null) {
        return;
    }

    if (password === "10801081") {

        const confirmReset = confirm(
            "Are you sure you want to delete all pairs?"
        );

        if (confirmReset) {

            pairs = [];

            savePairs();

            displayPairs();

            resultSection.classList.add("hidden");

            message.textContent =
                "All pairs have been successfully reset!";

            message.className = "message success";

            tpInput.value = "";

        }

    } else {

        alert("Incorrect password! Access denied.");

    }

});

