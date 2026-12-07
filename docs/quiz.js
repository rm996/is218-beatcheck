let current = 0;
let score = 0;
let answers = [];
let locked = false;

const el = id => document.getElementById(id);

function showQuestion() {
    locked = false;
    const q = questions[current];

    el("progress").textContent =
        `Question ${current + 1} / ${questions.length}`;

    el("points").textContent = `Score: ${score}`;
    el("bar").style.width =
        `${(current + 1) / questions.length * 100}%`;

    el("question").textContent = q.question;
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

    const q = questions[current];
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
        ? "Correct!"
        : `Correct answer: ${q.choices[q.answer]}`;

    el("points").textContent = `Score: ${score}`;

    el("next").textContent =
        current === questions.length - 1
        ? "See results"
        : "Next question";

    el("next").hidden = false;
    el("next").focus();
}

function showResults() {
    el("game").hidden = true;
    el("results").hidden = false;

    el("score").textContent = `${score}/${questions.length}`;

    el("accuracy").textContent =
        `${Math.round(score / questions.length * 100)}% accuracy`;

    let best = score;

    try {
        best = Math.max(
            score,
            Number(localStorage.getItem("beatcheck-best") || 0)
        );
        localStorage.setItem("beatcheck-best", best);
    } catch (error) {}

    el("best").textContent = `Personal best: ${best}/${questions.length}`;

    el("review").replaceChildren();

    questions.forEach((q, i) => {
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

    if (current === questions.length) {
        showResults();
    } else {
        showQuestion();
        el("choices").firstElementChild.focus();
    }
};

el("replay").onclick = () => {
    current = 0;
    score = 0;
    answers = [];
    locked = false;

    el("results").hidden = true;
    el("game").hidden = false;

    showQuestion();
    el("choices").firstElementChild.focus();
};

showQuestion();
EOFv
cat > docs/quiz.css <<'EOF'
[hidden] {
    display: none !important;
}

.streaming {
    --accent: #1ed760;
    --panel: #1c1c1c;
    --choice: #282828;
    --outline: #444;
}

.arcade {
    --accent: #c084fc;
    --panel: #24133e;
    --choice: #351c55;
    --outline: #7044a0;
    background: radial-gradient(
        ellipse at top, #321450, #10091e 70%
    );
    min-height: 100vh;
}

.quiz-main {
    max-width: 800px;
}

.quiz-main article {
    background: var(--panel);
    border-color: var(--outline);
}

.quiz-main h1,
.logo,
.eyebrow,
.quiz-status span,
nav a {
    color: var(--accent);
}

.quiz-status {
    display: flex;
    justify-content: space-between;
}

.meter {
    height: 10px;
    background: #333;
    border-radius: 20px;
    margin: 20px 0;
    overflow: hidden;
}

#bar {
    height: 100%;
    background: var(--accent);
    transition: width 0.3s;
}

.answer {
    display: block;
    width: 100%;
    background: var(--choice);
    color: white;
    border: 1px solid var(--outline);
    border-radius: 12px;
    padding: 18px;
    margin: 12px 0;
    text-align: left;
    font-size: 17px;
    cursor: pointer;
}

.answer:hover:not(:disabled) {
    border-color: var(--accent);
}

.answer.correct {
    background: #174b2c;
    border-color: #1ed760;
}

.answer.wrong {
    background: #512323;
    border-color: #ef4444;
}

.action {
    background: var(--accent);
    color: #121212;
    border: none;
    padding: 14px 26px;
    border-radius: 30px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
}

.arcade .action {
    border-radius: 8px;
    box-shadow: 0 0 20px #9333ea66;
    text-transform: uppercase;
}

.arcade article {
    box-shadow: 0 0 25px #9333ea22;
}

.arcade h1 {
    text-transform: uppercase;
    text-shadow: 0 0 25px #9333ea88;
}

button:focus-visible,
a:focus-visible {
    outline: 3px solid white;
    outline-offset: 4px;
}

.result-card {
    text-align: center;
}

#score {
    font-size: 80px;
    color: var(--accent);
    margin: 15px;
}

.review {
    margin: 15px 0;
}
