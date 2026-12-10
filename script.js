
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getDatabase,
    ref,
    onValue,
    runTransaction
} from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

import {
    getAuth,
    signInAnonymously
} from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";


// 1. Firebase configuration

const firebaseConfig = {
    apiKey: "AIzaSyC4pMR7Rm5xLmi9gCvpqSAtlJlvkbJa_3U",
    authDomain: "random-pair-generator-a832e.firebaseapp.com",
    databaseURL: "https://random-pair-generator-a832e-default-rtdb.firebaseio.com",
    projectId: "random-pair-generator-a832e",
    storageBucket: "random-pair-generator-a832e.firebasestorage.app",
    messagingSenderId: "601230591364",
    appId: "1:601230591364:web:0c18e92946b1d96f9749d1"
};


// 2. Initialize Firebase

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

const pairsRef = ref(db, "pairingState");


// 3. Student database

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


// 4. HTML elements

const form = document.getElementById("pair-form");
const tpInput = document.getElementById("tp-number");
const message = document.getElementById("message");

const resultSection =
    document.getElementById("result-section");

const partnerResult =
    document.getElementById("partner-result");

const groupsContainer =
    document.getElementById("groups-container");

const pairCounter =
    document.getElementById("pair-counter");

const resetButton =
    document.getElementById("reset-btn");


// 5. Shared data

let pairs = [];
let databaseReady = false;


// 6. Find an existing pair

function findExistingPair(tp) {

    return pairs.find(pair =>
        pair.student1.tp === tp ||
        pair.student2.tp === tp
    );

}


// 7. Display all pairs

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


// 8. Display partner result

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


// 9. Listen for database changes

function listenToPairs() {

    onValue(pairsRef, (snapshot) => {

        const data = snapshot.val();

        pairs = data && Array.isArray(data.pairs)
            ? data.pairs
            : [];

        displayPairs();

        databaseReady = true;

        form.querySelector("button").disabled = false;
        tpInput.disabled = false;

        message.textContent = "Database connected successfully!";
        message.className = "message success";

    }, (error) => {

        message.textContent =
            "Database error: " + error.message;

        message.className = "message error";

    });

}


// 10. Create a pair using a Firebase transaction

async function createPair(student) {

    let createdNewPair = false;

    try {

        const result = await runTransaction(
            pairsRef,
            (currentData) => {

                createdNewPair = false;

                const currentPairs =
                    currentData?.pairs || [];

                // Check whether already paired

                const existing = currentPairs.find(pair =>
                    pair.student1.tp === student.tp ||
                    pair.student2.tp === student.tp
                );

                if (existing) {
                    return;
                }

                // Check if all pairs are completed

                if (currentPairs.length >= 5) {
                    return;
                }

                // Find available students

                const usedTPs = currentPairs.flatMap(pair => [
                    pair.student1.tp,
                    pair.student2.tp
                ]);

                const availableStudents = students.filter(other =>
                    !usedTPs.includes(other.tp) &&
                    other.tp !== student.tp
                );

                if (availableStudents.length === 0) {
                    return;
                }

                // Random partner

                const randomIndex = Math.floor(
                    Math.random() * availableStudents.length
                );

                const partner = availableStudents[randomIndex];

                // Save the new pair

                currentPairs.push({
                    student1: student,
                    student2: partner
                });

                createdNewPair = true;

                return {
                    pairs: currentPairs
                };

            },
            {
                applyLocally: false
            }
        );

        if (!result.committed) {

            message.textContent =
                "Your pairing could not be completed. Please try again.";

            message.className = "message error";

            return;

        }

        const updatedPairs = result.snapshot.val()?.pairs || [];

        const existingPair = updatedPairs.find(pair =>
            pair.student1.tp === student.tp ||
            pair.student2.tp === student.tp
        );

        if (existingPair) {

            const partner =
                existingPair.student1.tp === student.tp
                    ? existingPair.student2
                    : existingPair.student1;

            if (createdNewPair) {

                message.textContent =
                    "Your partner has been selected successfully!";

                message.className = "message success";

            } else {

                message.textContent =
                    `You have already been paired with ${partner.name} (${partner.tp})!`;

                message.className = "message error";

            }

            showPartner(student, partner);

            return;
        }

        message.textContent =
            "All five pairs have already been created!";

        message.className = "message error";

    } catch (error) {

        console.error(error);

        message.textContent =
            "Something went wrong. Please try again.";

        message.className = "message error";

    }

}


// 11. Handle form submission

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!databaseReady) {

        message.textContent =
            "Please wait for the database connection.";

        message.className = "message error";

        return;
    }

    const enteredTP =
        tpInput.value.trim().toUpperCase();

    const student = students.find(student =>
        student.tp === enteredTP
    );

    // Validate TP number

    if (!student) {

        message.textContent =
            "Invalid TP number! Please check and try again.";

        message.className = "message error";

        tpInput.focus();

        return;
    }

    // Check existing pair

    const existingPair = findExistingPair(student.tp);

    if (existingPair) {

        const partner =
            existingPair.student1.tp === student.tp
                ? existingPair.student2
                : existingPair.student1;

        message.textContent =
            `You have already been paired with ${partner.name} (${partner.tp})!`;

        message.className = "message error";

        showPartner(student, partner);

        tpInput.value = "";

        return;
    }

    if (pairs.length >= 5) {

        message.textContent =
            "All five pairs have already been created!";

        message.className = "message error";

        return;
    }

    await createPair(student);

    tpInput.value = "";

});


// 12. Reset all pairs

resetButton.addEventListener("click", async function() {

    const password = prompt(
        "Enter the administrator password:"
    );

    if (password === null) return;

    if (password !== "10801081") {

        alert("Incorrect password!");

        return;
    }

    const confirmReset = confirm(
        "Are you sure? This will reset the pairs for EVERYONE."
    );

    if (!confirmReset) return;

    try {

        const result = await runTransaction(
            pairsRef,
            () => ({
                pairs: []
            }),
            {
                applyLocally: false
            }
        );

        if (result.committed) {

            resultSection.classList.add("hidden");

            message.textContent =
                "All pairs have been reset successfully!";

            message.className = "message success";

            tpInput.value = "";

        }

    } catch (error) {

        alert("Reset failed: " + error.message);

    }

});


// 13. Connect to Firebase

form.querySelector("button").disabled = true;
tpInput.disabled = true;

signInAnonymously(auth)
    .then(() => {

        console.log("Firebase authentication successful!");

        listenToPairs();

    })
    .catch((error) => {

        console.error(error);

        message.textContent =
            "Authentication failed. Please refresh the page.";

        message.className = "message error";

    });
