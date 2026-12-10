let frequencyRound;
let roundQuestions = [];
let current = 0;
let score = 0;
let answers = [];
let locked = false;

const el = id => document.getElementById(id);

function showQuestion() {
    locked = false;
    const q = roundQuestions[current];

    el("progress").textContent =
        `Question ${current + 1} of ${roundQuestions.length}`;

    el("points").textContent = `Score: ${score}`;

    el("bar").style.width =
        `${(current + 1) / roundQuestions.length * 100}%`;

    el("question").textContent = q.question;
    renderMusicChallenge(q);
    showUpgrade(q);
    el("choices").replaceChildren();
    el("feedback").textContent = "";
    el("next").hidden = true;

    q.choices.forEach((choice, index) => {
        const button = document.createElement("button");
        button.className = "answer";
        button.textContent = choice;
        button.onclick = () => selectAnswer(index);
        el("choices").appendChild(button);
    });
}

function selectAnswer(index) {
    if (locked) return;
    locked = true;

    const q = roundQuestions[current];
    revealMusicChallenge(q, index === q.answer);
    updateUpgrade(index === q.answer);
    answers.push(index);

    if (index === q.answer) score++;

    document.querySelectorAll(".answer").forEach((button, i) => {
        button.disabled = true;

        if (i === q.answer) {
            button.classList.add("correct");
        } else if (i === index) {
            button.classList.add("wrong");
        }
    });

    el("feedback").textContent = index === q.answer
        ? "Correct! Nice work."
        : `Correct answer: ${q.choices[q.answer]}`;

    el("points").textContent = `Score: ${score}`;

    el("next").textContent =
        current === roundQuestions.length - 1
        ? "See results"
        : "Next question";

    el("next").hidden = false;
    el("next").focus();
}

function showResults() {
    saveFrequencyRound(frequencyRound, "classic", score, roundQuestions.length, 0, bestStreak);
    addUpgradeResults(score, roundQuestions.length);
    el("game").hidden = true;
    el("results").hidden = false;

    el("score").textContent = `${score}/${roundQuestions.length}`;

    el("accuracy").textContent =
        `${Math.round(score / roundQuestions.length * 100)}% accuracy`;

    let best = score;

    try {
        best = Math.max(
            score,
            Number(localStorage.getItem("beatcheck-best") || 0)
        );
        localStorage.setItem("beatcheck-best", best);
    } catch (error) {}

    el("best").textContent = `Personal best: ${best}/${roundQuestions.length}`;

    el("review").replaceChildren();

    roundQuestions.forEach((q, i) => {
        const card = document.createElement("article");
        card.className = "review";

        const heading = document.createElement("h3");
        heading.textContent = q.question;

        const selected = document.createElement("p");
        selected.textContent = `Your answer: ${q.choices[answers[i]]}`;

        const correct = document.createElement("p");
        correct.textContent = `Correct answer: ${q.choices[q.answer]}`;

        card.append(heading, selected, correct);
        el("review").appendChild(card);
    });

    window.scrollTo(0, 0);
    el("replay").focus();
}

el("next").onclick = () => {
    if (!locked || el("game").hidden) return;
    current++;

    if (current === roundQuestions.length) {
        showResults();
    } else {
        showQuestion();
        el("choices").firstElementChild.focus();
    }
};


async function startRound() {
    resetUpgrade();
    frequencyRound = crypto.randomUUID();
    current = 0;
    score = 0;
    answers = [];
    locked = true;

    el("results").hidden = true;
    el("game").hidden = false;
    el("question").textContent = "Loading new music questions...";
    el("choices").replaceChildren();
    el("next").hidden = true;
    el("feedback").textContent = "";

    const round = await loadEnhancedQuestions();
    roundQuestions = round.questions;

    showQuestion();

    let source = document.getElementById("question-source");

    if (!source) {
        source = document.createElement("p");
        source.id = "question-source";
        source.style.fontSize = "12px";
        source.style.opacity = "0.7";
        el("game").appendChild(source);
    }

    source.textContent = "Question source: " + round.source;
}

el("replay").onclick = startRound;

startRound();
