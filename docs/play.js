let current = 0;
let score = 0;
let answers = [];

const el = id => document.getElementById(id);

function showQuestion() {
    const q = questions[current];

    el("progress").textContent =
        `Question ${current + 1} of ${questions.length}`;

    el("live-score").textContent = `Score: ${score}`;

    el("progress-bar").style.width =
        `${((current + 1) / questions.length) * 100}%`;

    el("question").textContent = q.question;
    el("choices").replaceChildren();
    el("feedback").textContent = "";
    el("next").hidden = true;

    q.choices.forEach((choice, index) => {
        const button = document.createElement("button");

        button.className = "quiz-option";
        button.textContent = choice;

        button.addEventListener("click", () => {
            selectAnswer(index);
        });

        el("choices").appendChild(button);
    });
}

function selectAnswer(selected) {
    const q = questions[current];
    const correct = selected === q.answer;

    answers.push(selected);

    if (correct) score++;

    document.querySelectorAll(".quiz-option")
        .forEach((button, index) => {
            button.disabled = true;

            if (index === q.answer) {
                button.classList.add("correct");
            } else if (index === selected) {
                button.classList.add("incorrect");
            }
        });

    el("feedback").textContent = correct
        ? "Correct! Nice work."
        : `Correct answer: ${q.choices[q.answer]}`;

    el("live-score").textContent = `Score: ${score}`;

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

    el("score").textContent =
        `${score}/${questions.length}`;

    el("accuracy").textContent =
        `${Math.round(score / questions.length * 100)}% accuracy`;

    let best = score;

    try {
        best = Math.max(
            score,
            Number(localStorage.getItem("beatcheck-best") || 0)
        );

        localStorage.setItem("beatcheck-best", best);
    } catch (error) {
        // The quiz still works if browser storage is unavailable.
    }

    el("best-score").textContent =
        `Personal best on this browser: ${best}/${questions.length}`;

    el("review").replaceChildren();

    questions.forEach((q, index) => {
        const card = document.createElement("article");
        card.className = "review-card";

        const heading = document.createElement("h3");
        heading.textContent = q.question;

        const selected = document.createElement("p");
        selected.textContent =
            `Your answer: ${q.choices[answers[index]]}`;

        const correct = document.createElement("p");
        correct.textContent =
            `Correct answer: ${q.choices[q.answer]}`;

        correct.className =
            answers[index] === q.answer
            ? "correct-text"
            : "incorrect-text";

        card.append(heading, selected, correct);
        el("review").appendChild(card);
    });

    window.scrollTo(0, 0);
    el("replay").focus();
}

el("next").addEventListener("click", () => {
    current++;

    if (current === questions.length) {
        showResults();
    } else {
        showQuestion();
        el("choices").firstElementChild.focus();
    }
});

el("replay").addEventListener("click", () => {
    current = 0;
    score = 0;
    answers = [];

    el("results").hidden = true;
    el("game").hidden = false;

    showQuestion();
    el("choices").firstElementChild.focus();
});

showQuestion();
