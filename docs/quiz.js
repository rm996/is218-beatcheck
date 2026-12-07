let current = 0;
let score = 0;
let answers = [];
let locked = false;

const el = id => document.getElementById(id);

function showQuestion() {
    locked = false;
    const q = questions[current];

    el("progress").textContent =
        `Question ${current + 1} of ${questions.length}`;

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
        ? "Correct! Nice work."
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
