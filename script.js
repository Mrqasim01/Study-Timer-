let pomodoro = document.getElementById("pomodoro-timer");
let short = document.getElementById("short-timer");
let long = document.getElementById("long-timer");
let timers = document.querySelectorAll(".timer-display");

let session = document.getElementById("pomodoro-session");
let shortBreak = document.getElementById("short-break");
let longBreak = document.getElementById("long-break");

let startBtn = document.getElementById("start");
let stopBtn = document.getElementById("stop");
let timerMsg = document.getElementById("timer-message");
let customMinutesInput = document.getElementById("custom-minutes");
let setCustomBtn = document.getElementById("set-custom");
let customTimer = document.getElementById("custom-timer");

let currentTimer = null;
let myInterval = null;

timers.forEach((timer) => {
    const initialTime = timer.dataset.display || "00:00";
    buildFlipClock(timer, initialTime);
});

// Helper function to update the text without breaking the HTML
function createFlipClockHTML(timeString) {
    const digits = timeString.replace(/:/g, "").padStart(4, "0").split("");
    return `
        <div class="flip-clock">
            ${digits
                .map((digit, index) => {
                    return `
                        <div class="flip-card" data-value="${digit}">
                            <div class="upper">${digit}</div>
                            <div class="lower">${digit}</div>
                            <div class="flip-upper">${digit}</div>
                            <div class="flip-lower">${digit}</div>
                        </div>
                        ${index === 1 ? '<div class="colon">:</div>' : ""}
                    `;
                })
                .join("")}
        </div>
    `;
}

function buildFlipClock(displayDiv, timeString) {
    displayDiv.innerHTML = createFlipClockHTML(timeString);
}

function updateFlipClock(displayDiv, timeString) {
    const digits = timeString.replace(/:/g, "").padStart(4, "0").split("");
    const cards = displayDiv.querySelectorAll(".flip-card");

    cards.forEach((card, index) => {
        const newDigit = digits[index];
        const currentDigit = card.dataset.value;
        if (currentDigit === newDigit) return;

        card.dataset.value = newDigit;
        const upper = card.querySelector(".upper");
        const lower = card.querySelector(".lower");
        const flipUpper = card.querySelector(".flip-upper");
        const flipLower = card.querySelector(".flip-lower");

        flipUpper.textContent = currentDigit;
        flipLower.textContent = newDigit;
        card.classList.add("flipping");

        setTimeout(() => {
            upper.textContent = newDigit;
            lower.textContent = newDigit;
            card.classList.remove("flipping");
        }, 500);
    });
}

function updateTimerText(displayDiv, timeString) {
    if (displayDiv.querySelector(".flip-clock")) {
        updateFlipClock(displayDiv, timeString);
    } else {
        const h1 = displayDiv.querySelector(".time");
        if (h1) {
            h1.textContent = timeString;
        }
    }
}

// Audio files
var click_sound = new Audio("click.mp3");
var bell = new Audio("bell.mp3"); 

// show the default timer
function showDefaultTimer() {
    hideAll();
    pomodoro.style.display = "block";
    session.classList.add("active");
    shortBreak.classList.remove("active");
    longBreak.classList.remove("active");
    currentTimer = pomodoro;
}

function hideAll() {
    timers.forEach((timer) => (timer.style.display = "none"));
    clearInterval(myInterval);
    myInterval = null;
    
    // Reset numbers to defaults when switching modes
    buildFlipClock(pomodoro, "25:00");
    buildFlipClock(short, "5:00");
    buildFlipClock(long, "10:00");
}

function selectTimer(displayDiv) {
    hideAll();
    displayDiv.style.display = "block";
    currentTimer = displayDiv;
}

session.addEventListener("click", () => {
    selectTimer(pomodoro);
    session.classList.add("active");
    shortBreak.classList.remove("active");
    longBreak.classList.remove("active");
});

shortBreak.addEventListener("click", () => {
    selectTimer(short);
    session.classList.remove("active");
    shortBreak.classList.add("active");
    longBreak.classList.remove("active");
});

longBreak.addEventListener("click", () => {
    selectTimer(long);
    session.classList.remove("active");
    shortBreak.classList.remove("active");
    longBreak.classList.add("active");
});

setCustomBtn.addEventListener("click", () => {
    const minutes = parseInt(customMinutesInput.value, 10);

    if (!minutes || minutes <= 0) {
        timerMsg.textContent = "Please enter a valid number of minutes.";
        timerMsg.style.display = "block";
        return;
    }

    const durationString = `${minutes}.00`;
    customTimer.setAttribute("data-duration", durationString);
    buildFlipClock(customTimer, `${minutes.toString()}:00`);
    selectTimer(customTimer);

    session.classList.remove("active");
    shortBreak.classList.remove("active");
    longBreak.classList.remove("active");
    timerMsg.style.display = "none";
});

function startTimer(timerDisplay) {
    if (myInterval) clearInterval(myInterval);

    // Get duration (e.g., "25.00")
    let durationValue = parseFloat(timerDisplay.getAttribute("data-duration"));
    let durationInMs = durationValue * 60 * 1000;
    let endTimestamp = Date.now() + durationInMs;

    myInterval = setInterval(function () {
        const timeRemaining = endTimestamp - Date.now();

        if (timeRemaining <= 0) {
            clearInterval(myInterval);
            updateTimerText(timerDisplay, "00:00");
            new Audio("https://www.freespecialeffects.co.uk/soundfx/scifi/electronic.wav").play();
        } else {
            const minutes = Math.floor(timeRemaining / 60000);
            const seconds = Math.floor((timeRemaining % 60000) / 1000);
            const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;
            
            // CRITICAL FIX: Only update the H1 text
            updateTimerText(timerDisplay, formattedTime);
        }
    }, 1000);
}

startBtn.addEventListener("click", () => {
    if (currentTimer) {
        startTimer(currentTimer);
        timerMsg.style.display = "none";
    } else {
        timerMsg.style.display = "block";
    }
});

stopBtn.addEventListener("click", () => {
    clearInterval(myInterval);
    myInterval = null;
});

// Run default
showDefaultTimer();