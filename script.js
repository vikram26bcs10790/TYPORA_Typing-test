
const quoteElement = document.getElementById("quote");
const typingInput = document.getElementById("typingInput");

const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");
const timerElement = document.getElementById("timer");
const errorsElement = document.getElementById("errors");

const statusElement = document.getElementById("status");

const restartBtn = document.getElementById("restartBtn");
const tryAgainBtn = document.getElementById("tryAgainBtn");
const shareResultBtn = document.getElementById("shareResultBtn");

const resultsSection = document.getElementById("results");

const finalWpmElement = document.getElementById("finalWpm");
const finalAccuracyElement = document.getElementById("finalAccuracy");
const finalErrorsElement = document.getElementById("finalErrors");

const rawWpmElement = document.getElementById("rawWpm");
const characterStatsElement = document.getElementById("characterStats");
const consistencyElement = document.getElementById("consistency");

const resultTestTypeElement = document.getElementById("resultTestType");
const resultDifficultyElement = document.getElementById("resultDifficulty");
const resultTimeElement = document.getElementById("resultTime");
const sessionTimeElement = document.getElementById("sessionTime");

const performanceChart = document.getElementById("performanceChart");

const themeBtn = document.getElementById("themeBtn");

let selectedTime = 15;
let selectedLevel = "easy";

let timeLeft = selectedTime;

let timerInterval = null;

let testStarted = false;
let testFinished = false;

let currentText = "";

let tabShortcutPressed = false;

let speedHistory = [];
let lastResult = null;

let testStartTime = null;
let elapsedSeconds = 0;

const paragraphs = {

    easy: [
        "The quick brown fox jumps over the lazy dog. Learning something new every day makes life more interesting. Practice is the key to success.",

        "A good morning brings new opportunities and fresh ideas. Keep working hard and believe in yourself. Small steps can create big changes.",

        "Technology makes our lives easier and connects people around the world. We use computers to learn, communicate, create and explore.",

        "Reading books improves our knowledge and imagination. Every page teaches us something new. A curious mind always finds something interesting."
    ],

    medium: [
        "Success is not achieved overnight. It requires patience, discipline, dedication and consistent effort. Every mistake is an opportunity to learn something valuable.",

        "Modern technology has transformed the way people communicate, work and share information. Digital platforms create opportunities for creativity and innovation.",

        "Programming is a creative process that involves solving problems through logical thinking. Developers build applications that make everyday tasks easier.",

        "The difference between an ordinary person and an extraordinary person is often consistency. Keep improving your skills and never stop exploring new possibilities."
    ],

    hard: [
        "JavaScript is a versatile programming language used for interactive websites, applications and modern software development. Developers use functions, objects and arrays to organize complex logic.",

        "In 2026, technology continues to evolve rapidly. Artificial intelligence, automation, cybersecurity and cloud computing are transforming industries worldwide.",

        "function calculateSpeed(characters, seconds) { return (characters / 5) / (seconds / 60); } Accuracy matters just as much as speed!",

        "A developer's journey involves debugging, testing, problem-solving and continuous learning. Writing clean code is important; understanding the logic behind it is even more valuable."
    ]

};


function generateText() {

    const collection = paragraphs[selectedLevel];

    const targetLength = selectedTime * 10;

    let generatedText = "";

    while (generatedText.length < targetLength) {

        const randomIndex = Math.floor(
            Math.random() * collection.length
        );

        generatedText += collection[randomIndex] + " ";

    }

    return generatedText.trim();

}


function displayText() {

    quoteElement.innerHTML = "";

    const fragment = document.createDocumentFragment();

    [...currentText].forEach((character, index) => {

        const span = document.createElement("span");

        span.textContent = character;
        span.dataset.index = index;

        fragment.appendChild(span);

    });

    quoteElement.appendChild(fragment);

    updateCharacterHighlighting();

}


function updateCharacterHighlighting() {

    const typedText = typingInput.value;

    const characters = quoteElement.querySelectorAll("span");

    characters.forEach((character, index) => {

        character.classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (index < typedText.length) {

            if (typedText[index] === currentText[index]) {

                character.classList.add("correct");

            } else {

                character.classList.add("incorrect");

            }

        }

    });

    if (typedText.length < characters.length) {

        characters[typedText.length].classList.add("current");

    }

}


function getCharacterStatistics(typedText) {

    let correct = 0;
    let incorrect = 0;
    let extra = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (i >= currentText.length) {

            extra++;

        } else if (typedText[i] === currentText[i]) {

            correct++;

        } else {

            incorrect++;

        }

    }

    const missed = Math.max(
        0,
        currentText.length - typedText.length
    );

    return {
        correct,
        incorrect,
        extra,
        missed
    };

}


function getElapsedTime() {

    if (!testStarted || !testStartTime) {
        return 0;
    }

    return Math.min(
        selectedTime,
        (Date.now() - testStartTime) / 1000
    );

}


function calculateStatistics() {

    const typedText = typingInput.value;

    const characterStats = getCharacterStatistics(typedText);

    const elapsedTime = getElapsedTime();

    let wpm = 0;
    let rawWpm = 0;

    if (elapsedTime > 0) {

        wpm = Math.round(
            (characterStats.correct / 5) /
            (elapsedTime / 60)
        );

        rawWpm = Math.round(
            (typedText.length / 5) /
            (elapsedTime / 60)
        );

    }

    const totalTyped = typedText.length;

    let accuracy = 100;

    if (totalTyped > 0) {

        accuracy = Math.round(
            (characterStats.correct / totalTyped) * 100
        );

    }

    wpmElement.textContent = wpm;

    accuracyElement.textContent = accuracy + "%";

    errorsElement.textContent =
        characterStats.incorrect + characterStats.extra;

    return {
        wpm,
        rawWpm,
        accuracy,
        errors: characterStats.incorrect + characterStats.extra,
        correctCharacters: characterStats.correct,
        totalCharacters: totalTyped,
        characterStats,
        elapsedTime
    };

}


function recordSpeed() {

    if (!testStarted || testFinished) {
        return;
    }

    const result = calculateStatistics();

    speedHistory.push({
        time: Math.max(1, Math.ceil(result.elapsedTime)),
        wpm: result.wpm
    });

}


function startTimer() {

    if (testStarted || testFinished) {
        return;
    }

    testStarted = true;

    testStartTime = Date.now();

    statusElement.textContent = "Typing in progress...";

    timerInterval = setInterval(() => {

        elapsedSeconds = Math.floor(getElapsedTime());

        timeLeft = Math.max(
            0,
            selectedTime - elapsedSeconds
        );

        timerElement.textContent = timeLeft;

        calculateStatistics();

        recordSpeed();

        if (timeLeft <= 0) {

            finishTest();

        }

    }, 1000);

}


function calculateConsistency() {

    const values = speedHistory
        .map(item => item.wpm)
        .filter(value => value > 0);

    if (values.length < 2) {
        return values.length === 1 ? 100 : 0;
    }

    const average =
        values.reduce((sum, value) => sum + value, 0) /
        values.length;

    const variance =
        values.reduce(
            (sum, value) => sum + Math.pow(value - average, 2),
            0
        ) / values.length;

    const standardDeviation = Math.sqrt(variance);

    const consistency = Math.max(
        0,
        Math.min(
            100,
            Math.round(100 - (standardDeviation / average) * 100)
        )
    );

    return consistency;

}


function animateNumber(element, finalValue, suffix = "") {

    const target = Number(finalValue);

    const duration = 800;
    const startTime = performance.now();

    function update(currentTime) {

        const progress = Math.min(
            (currentTime - startTime) / duration,
            1
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        const currentValue = Math.round(target * eased);

        element.textContent = currentValue + suffix;

        if (progress < 1) {

            requestAnimationFrame(update);

        }

    }

    element.textContent = "0" + suffix;

    requestAnimationFrame(update);

}


function drawPerformanceChart() {

    if (!performanceChart) {
        return;
    }

    const ctx = performanceChart.getContext("2d");

    const rect = performanceChart.getBoundingClientRect();

    const width = rect.width || 500;
    const height = rect.height || 260;

    const pixelRatio = window.devicePixelRatio || 1;

    performanceChart.width = width * pixelRatio;
    performanceChart.height = height * pixelRatio;

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.body);

    const primary = styles.getPropertyValue("--primary").trim() || "#f4c95d";
    const muted = styles.getPropertyValue("--text-muted").trim() || "#71717a";
    const border = styles.getPropertyValue("--border").trim() || "#34363d";

    const left = 42;
    const right = 15;
    const top = 20;
    const bottom = 35;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    const values = speedHistory.map(item => item.wpm);

    const maximum = Math.max(
        20,
        ...values
    );

    const yMaximum = Math.ceil(maximum / 20) * 20;

    ctx.font = "11px Roboto Mono";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {

        const y = top + chartHeight * (i / 4);

        const value = Math.round(
            yMaximum * (1 - i / 4)
        );

        ctx.beginPath();

        ctx.strokeStyle = border;
        ctx.lineWidth = 1;

        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);

        ctx.stroke();

        ctx.fillStyle = muted;

        ctx.fillText(
            value,
            left - 9,
            y
        );

    }

    if (values.length === 0) {

        ctx.fillStyle = muted;
        ctx.textAlign = "center";

        ctx.fillText(
            "No typing data available",
            width / 2,
            height / 2
        );

        return;

    }

    const points = values.map((value, index) => {

        const x = values.length === 1
            ? left + chartWidth / 2
            : left + (index / (values.length - 1)) * chartWidth;

        const y =
            top + chartHeight -
            (value / yMaximum) * chartHeight;

        return { x, y };

    });

    const gradient = ctx.createLinearGradient(
        0,
        top,
        0,
        height - bottom
    );

    gradient.addColorStop(0, "rgba(244, 201, 93, 0.30)");
    gradient.addColorStop(1, "rgba(244, 201, 93, 0.01)");

    ctx.beginPath();

    ctx.moveTo(points[0].x, height - bottom);

    points.forEach(point => {
        ctx.lineTo(point.x, point.y);
    });

    ctx.lineTo(points[points.length - 1].x, height - bottom);

    ctx.closePath();

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();

    points.forEach((point, index) => {

        if (index === 0) {

            ctx.moveTo(point.x, point.y);

        } else {

            ctx.lineTo(point.x, point.y);

        }

    });

    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.stroke();

    points.forEach(point => {

        ctx.beginPath();

        ctx.arc(
            point.x,
            point.y,
            3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = primary;
        ctx.fill();

    });

    ctx.fillStyle = muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    ctx.fillText("0s", left, height - bottom + 12);

    ctx.fillText(
        selectedTime + "s",
        width - right,
        height - bottom + 12
    );

}


function finishTest() {

    if (testFinished) {
        return;
    }

    testFinished = true;

    clearInterval(timerInterval);

    timerInterval = null;

    if (testStarted) {

        elapsedSeconds = Math.max(
            1,
            Math.min(
                selectedTime,
                Math.ceil(getElapsedTime())
            )
        );

    }

    timeLeft = Math.max(
        0,
        selectedTime - elapsedSeconds
    );

    timerElement.textContent = timeLeft;

    if (testStarted && speedHistory.length === 0) {
        recordSpeed();
    }

    typingInput.disabled = true;

    statusElement.textContent = "Test completed!";

    const result = calculateStatistics();

    const consistency = calculateConsistency();

    const stats = result.characterStats;

    finalWpmElement.textContent = result.wpm;

    finalAccuracyElement.textContent =
        result.accuracy + "%";

    finalErrorsElement.textContent = result.errors;

    rawWpmElement.textContent = result.rawWpm;

    characterStatsElement.textContent =
        `${stats.correct}/${stats.incorrect}/${stats.extra}/${stats.missed}`;

    consistencyElement.textContent =
        consistency + "%";

    resultTestTypeElement.textContent =
        `TIME ${selectedTime}`;

    resultDifficultyElement.textContent =
        selectedLevel.toUpperCase();

    resultTimeElement.textContent =
        elapsedSeconds + "s";

    sessionTimeElement.textContent =
        "SESSION";

    lastResult = {
        wpm: result.wpm,
        rawWpm: result.rawWpm,
        accuracy: result.accuracy,
        errors: result.errors,
        consistency,
        characters: stats,
        time: selectedTime,
        elapsed: elapsedSeconds,
        level: selectedLevel
    };

    resultsSection.hidden = false;

    animateNumber(finalWpmElement, result.wpm);

    animateNumber(
        finalAccuracyElement,
        result.accuracy,
        "%"
    );

    saveResult(lastResult);

    drawPerformanceChart();

    setTimeout(() => {

        resultsSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }, 150);

}


function saveResult(result) {

    try {

        const history = JSON.parse(
            localStorage.getItem("typoraHistory") || "[]"
        );

        const newResult = {
            wpm: result.wpm,
            rawWpm: result.rawWpm,
            accuracy: result.accuracy,
            errors: result.errors,
            consistency: result.consistency,
            time: result.time,
            elapsed: result.elapsed,
            level: result.level,
            date: new Date().toISOString()
        };

        history.push(newResult);

        if (history.length > 50) {
            history.shift();
        }

        localStorage.setItem(
            "typoraHistory",
            JSON.stringify(history)
        );

        const previousBest = Number(
            localStorage.getItem("typoraBest") || 0
        );

        if (result.wpm > previousBest) {

            localStorage.setItem(
                "typoraBest",
                result.wpm
            );

        }

    } catch (error) {

        console.warn(
            "Could not save test history:",
            error
        );

    }

}


function restartTest() {

    clearInterval(timerInterval);

    timerInterval = null;

    testStarted = false;
    testFinished = false;

    testStartTime = null;
    elapsedSeconds = 0;

    timeLeft = selectedTime;

    speedHistory = [];

    lastResult = null;

    typingInput.value = "";

    typingInput.disabled = false;

    typingInput.maxLength = selectedTime * 10 + 10000;

    resultsSection.hidden = true;

    wpmElement.textContent = "0";

    accuracyElement.textContent = "100%";

    timerElement.textContent = selectedTime;

    errorsElement.textContent = "0";

    statusElement.textContent = "Ready to begin";

    currentText = generateText();

    displayText();

    typingInput.focus();

}


typingInput.addEventListener("input", () => {

    if (testFinished) {
        return;
    }

    if (typingInput.value.length > 0) {
        startTimer();
    }

    if (typingInput.value.length > currentText.length) {

        typingInput.value = typingInput.value.slice(
            0,
            currentText.length
        );

    }

    updateCharacterHighlighting();

    calculateStatistics();

    if (typingInput.value.length === currentText.length) {
        finishTest();
    }

});


restartBtn.addEventListener("click", restartTest);

tryAgainBtn.addEventListener("click", restartTest);


const timeButtons = document.querySelectorAll("[data-time]");

timeButtons.forEach(button => {

    button.addEventListener("click", () => {

        if (testStarted && !testFinished) {
            return;
        }

        selectedTime = Number(button.dataset.time);

        timeButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        restartTest();

    });

});


const levelButtons = document.querySelectorAll("[data-level]");

levelButtons.forEach(button => {

    button.addEventListener("click", () => {

        if (testStarted && !testFinished) {
            return;
        }

        selectedLevel = button.dataset.level;

        levelButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        restartTest();

    });

});


typingInput.addEventListener("keydown", event => {

    if (event.key === "Tab") {

        event.preventDefault();

        tabShortcutPressed = true;

    } else if (
        event.key === "Enter" &&
        tabShortcutPressed
    ) {

        event.preventDefault();

        tabShortcutPressed = false;

        restartTest();

    } else {

        tabShortcutPressed = false;

    }

});


function applyTheme(theme) {

    const lightTheme = {

        "--bg": "#f4f4f0",
        "--bg-secondary": "#ffffff",
        "--bg-card": "#eeeeea",
        "--bg-hover": "#e6e6df",

        "--primary": "#a77b13",
        "--primary-hover": "#8d660e",

        "--text": "#202124",
        "--text-secondary": "#62646a",
        "--text-muted": "#85868b",

        "--border": "#deded6",

        "--success": "#228b55",
        "--error": "#d83c3c"

    };

    const darkTheme = {

        "--bg": "#17191d",
        "--bg-secondary": "#1e2025",
        "--bg-card": "#24262c",
        "--bg-hover": "#2b2e35",

        "--primary": "#f4c95d",
        "--primary-hover": "#ffda78",

        "--text": "#f5f5f5",
        "--text-secondary": "#a1a1aa",
        "--text-muted": "#71717a",

        "--border": "#34363d",

        "--success": "#75d69c",
        "--error": "#ff7373"

    };

    const selectedTheme =
        theme === "light" ? lightTheme : darkTheme;

    Object.entries(selectedTheme).forEach(([key, value]) => {

        document.body.style.setProperty(key, value);

    });

    document.body.dataset.theme = theme;

    themeBtn.textContent =
        theme === "light" ? "☀" : "◐";

    themeBtn.setAttribute(
        "aria-label",
        theme === "light"
            ? "Switch to dark theme"
            : "Switch to light theme"
    );

    try {

        localStorage.setItem("typoraTheme", theme);

    } catch (error) {

        console.warn("Could not save theme:", error);

    }

    if (testFinished) {
        drawPerformanceChart();
    }

}


themeBtn.addEventListener("click", () => {

    const currentTheme =
        document.body.dataset.theme || "dark";

    const newTheme =
        currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

});


if (shareResultBtn) {

    shareResultBtn.addEventListener("click", async () => {

        if (!lastResult) {
            return;
        }

        const resultText =
            `My TYPORA typing test results!\n\n` +
            `WPM: ${lastResult.wpm}\n` +
            `Accuracy: ${lastResult.accuracy}%\n` +
            `Raw WPM: ${lastResult.rawWpm}\n` +
            `Consistency: ${lastResult.consistency}%\n` +
            `Difficulty: ${lastResult.level.toUpperCase()}\n` +
            `Duration: ${lastResult.elapsed}s\n\n` +
            `Find Your Flow. Master Your Speed.`;

        try {

            if (navigator.share) {

                await navigator.share({
                    title: "My TYPORA Results",
                    text: resultText
                });

            } else {

                await navigator.clipboard.writeText(resultText);

                shareResultBtn.textContent = "✓ Copied!";

                setTimeout(() => {
                    shareResultBtn.textContent = "↗ Share Result";
                }, 2000);

            }

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error("Sharing failed:", error);

                shareResultBtn.textContent = "Unable to share";

                setTimeout(() => {
                    shareResultBtn.textContent = "↗ Share Result";
                }, 2000);

            }

        }

    });

}


function initializeTypora() {

    let savedTheme = "dark";

    try {

        savedTheme =
            localStorage.getItem("typoraTheme") || "dark";

    } catch (error) {

        console.warn("Could not read saved theme:", error);

    }

    applyTheme(savedTheme);

    restartTest();

    console.log(
        "TYPORA is ready! Find Your Flow. Master Your Speed."
    );

}


initializeTypora();
