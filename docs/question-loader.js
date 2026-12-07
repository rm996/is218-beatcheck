let questionPool = [];
let previousRound = new Set();

function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function shuffleChoices(q) {
    const correct = q.choices[q.answer];
    const choices = shuffle(q.choices);

    return {
        ...q,
        choices,
        answer: choices.indexOf(correct)
    };
}

async function loadMusicQuestions() {
    let source = "Open Trivia Database";

    try {
        if (questionPool.length < 10) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);

            try {
                const response = await fetch(
                    "https://opentdb.com/api.php?amount=50&category=12&type=multiple&encode=url3986",
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("API unavailable");
                }

                const data = await response.json();

                if (data.response_code !== 0) {
                    throw new Error("Questions unavailable");
                }

                const incoming = data.results.map((q, i) => {
                    const correct = decodeURIComponent(q.correct_answer);

                    return {
                        id: i + 1,
                        question: decodeURIComponent(q.question),
                        choices: [
                            correct,
                            ...q.incorrect_answers.map(
                                answer => decodeURIComponent(answer)
                            )
                        ],
                        answer: 0
                    };
                });

                const unique = new Map();

                [...questionPool, ...incoming].forEach(q => {
                    if (!previousRound.has(q.question)) {
                        unique.set(q.question, q);
                    }
                });

                questionPool = shuffle([...unique.values()]);
            } finally {
                clearTimeout(timeout);
            }
        }

        if (questionPool.length < 10) {
            throw new Error("Not enough new questions");
        }

        const round = questionPool.splice(0, 10);
        previousRound = new Set(round.map(q => q.question));

        return {
            questions: round.map(shuffleChoices),
            source
        };

    } catch (error) {
        return {
            questions: shuffle(questions)
                .slice(0, 10)
                .map(shuffleChoices),
            source: "Offline question bank"
        };
    }
}
