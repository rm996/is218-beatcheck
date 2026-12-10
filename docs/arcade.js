let frequencyRound;
const el = id => document.getElementById(id);

let roundQuestions = [];
let current = 0;
let points = 0;
let lives = 3;
let streak = 0;
let longest = 0;
let correctCount = 0;
let timeLeft = 15;
let timer;
let deadline;
let locked = true;
let loading = false;

function updateHUD() {
    el("points").textContent = points;
    el("timer").textContent = timeLeft + "s";
    el("lives").textContent =
        "♥ ".repeat(lives) + "♡ ".repeat(3 - lives);
    el("combo").textContent = Math.min(streak + 1, 3) + "X";
    el("timer-bar").style.width = timeLeft / 15 * 100 + "%";
    el("timer-bar").style.background =
        timeLeft <= 5 ? "#fb416c" : "#c084fc";
}

async function startGame() {
    if (loading) return;

    loading = true;
    resetUpgrade();
    frequencyRound = crypto.randomUUID();
    clearInterval(timer);

    el("intro").hidden = false;
    el("game").hidden = true;
    el("results").hidden = true;
    el("start").disabled = true;
    el("loading").textContent = "Loading fresh music questions...";

    const round = await loadEnhancedQuestions();
    roundQuestions = round.questions;

    current = 0;
    points = 0;
    lives = 3;
    streak = 0;
    longest = 0;
    correctCount = 0;

    el("source").textContent = "Question source: " + round.source;
    el("intro").hidden = true;
    el("game").hidden = false;
    el("start").disabled = false;
    el("loading").textContent = "";

    loading = false;
    showQuestion();
}

function showQuestion() {
    clearInterval(timer);

    locked = false;
    timeLeft = 15;

    const q = roundQuestions[current];

    el("level").textContent =
        "LEVEL 0" + (Math.floor(current / 3) + 1);

    el("progress").textContent =
        "ROUND " + (current + 1) + " / " + roundQuestions.length;

    el("question").textContent = q.question;
    renderMusicChallenge(q);
    showUpgrade(q);
    el("choices").replaceChildren();
    el("feedback").textContent = "";
    el("next").hidden = true;

    q.choices.forEach((choice, i) => {
        const button = document.createElement("button");

        button.className = "arcade-answer";
        button.textContent =
            String.fromCharCode(65 + i) + " / " + choice;

        button.onclick = () => answer(i);
        el("choices").appendChild(button);
    });

    updateHUD();
    deadline = Date.now() + 15000;
    if (q.audio) deadline += 10000;

    timer = setInterval(() => {
        timeLeft = Math.min(15, Math.max(
            0, Math.ceil((deadline - Date.now()) / 1000)
        ));

        updateHUD();

        if (timeLeft === 0) answer(-1);
    }, 100);

    el("choices").firstElementChild.focus();
}

function answer(index) {
    if (locked) return;

    locked = true;
    clearInterval(timer);

    timeLeft = Math.min(15, Math.max(
        0, Math.ceil((deadline - Date.now()) / 1000)
    ));

    if (timeLeft === 0) index = -1;

    const q = roundQuestions[current];

    revealMusicChallenge(q, index === q.answer);
    updateUpgrade(index === q.answer);
    if (index === q.answer) {
        streak++;
        correctCount++;
        longest = Math.max(longest, streak);

        const earned =
            (100 + timeLeft * 10) * Math.min(streak, 3);

        points += earned;

        el("feedback").textContent =
            "CORRECT! +" + earned + " POINTS";
    } else {
        lives--;
        streak = 0;

        el("feedback").textContent =
            (index === -1 ? "TIME'S UP! " : "LIFE LOST! ") +
            "Correct answer: " + q.choices[q.answer];
    }

    document.querySelectorAll(".arcade-answer").forEach((button, i) => {
        button.disabled = true;

        if (i === q.answer) {
            button.classList.add("right");
        } else if (i === index) {
            button.classList.add("wrong");
        }
    });

    updateHUD();

    el("next").textContent =
        lives === 0 || current === roundQuestions.length - 1
        ? "VIEW RESULTS" : "NEXT ROUND";

    el("next").hidden = false;
    secondChance();
    el("next").focus();
}

function finishGame() {
    saveFrequencyRound(frequencyRound, "arcade", correctCount, current, points, longest);
    addUpgradeResults(points, roundQuestions.length);
    clearInterval(timer);

    el("game").hidden = true;
    el("results").hidden = false;

    el("result-title").textContent =
        lives === 0 ? "GAME OVER" : "YOU SURVIVED";

    el("final-score").textContent = points;

    el("rank").textContent =
        points >= 5000 ? "LEGEND" :
        points >= 2500 ? "HEADLINER" :
        points >= 1000 ? "RISING STAR" : "ROOKIE";

    el("summary").textContent =
        correctCount + " correct answers | Longest streak: " + longest;

    let best = points;

    try {
        best = Math.max(
            points,
            Number(localStorage.getItem("arcade-high-score")) || 0
        );

        localStorage.setItem("arcade-high-score", best);
    } catch {}

    el("best").textContent = "PERSONAL HIGH SCORE: " + best;
    el("replay").focus();
}

el("next").onclick = () => {
    if (!locked || el("game").hidden) return;

    current++;

    if (lives === 0 || current >= roundQuestions.length) {
        finishGame();
    } else {
        showQuestion();
    }
};

el("start").onclick = startGame;
el("replay").onclick = startGame;
