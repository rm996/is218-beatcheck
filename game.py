QUESTIONS = [
    {
        "id": 1,
        "question": "Who released the album Blonde?",
        "choices": ["Drake", "Frank Ocean", "The Weeknd", "Kanye West"],
        "answer": 1
    },
    {
        "id": 2,
        "question": "Which band released Rumours?",
        "choices": ["Fleetwood Mac", "Queen", "The Beatles", "Nirvana"],
        "answer": 0
    },
    {
        "id": 3,
        "question": "Who released the song Massive?",
        "choices": ["Travis Scott", "Future", "Drake", "J. Cole"],
        "answer": 2
    },
    {
        "id": 4,
        "question": "Which artist released SOS?",
        "choices": ["Rihanna", "Adele", "Beyonce", "SZA"],
        "answer": 3
    },
    {
        "id": 5,
        "question": "Who released the album DAMN.?",
        "choices": ["Kendrick Lamar", "Drake", "Nas", "J. Cole"],
        "answer": 0
    },
    {
        "id": 6,
        "question": "Which band recorded Gold Dust Woman?",
        "choices": ["Radiohead", "Fleetwood Mac", "Oasis", "Coldplay"],
        "answer": 1
    },
    {
        "id": 7,
        "question": "Who released the album After Hours?",
        "choices": ["Post Malone", "Frank Ocean", "The Weeknd", "Bruno Mars"],
        "answer": 2
    },
    {
        "id": 8,
        "question": "Who released ASTROWORLD?",
        "choices": ["Future", "Drake", "Don Toliver", "Travis Scott"],
        "answer": 3
    },
    {
        "id": 9,
        "question": "Which artist released 1989?",
        "choices": ["Taylor Swift", "Lorde", "Ariana Grande", "Olivia Rodrigo"],
        "answer": 0
    },
    {
        "id": 10,
        "question": "Who released the album 2014 Forest Hills Drive?",
        "choices": ["Kendrick Lamar", "J. Cole", "Jay-Z", "Drake"],
        "answer": 1
    }
]


def get_questions():
    return [
        {
            "id": q["id"],
            "question": q["question"],
            "choices": list(q["choices"])
        }
        for q in QUESTIONS
    ]


def calculate_score(answers):
    if not isinstance(answers, list):
        raise ValueError("Answers must be a list.")

    if len(answers) != len(QUESTIONS):
        raise ValueError("All 10 questions must be answered.")

    if any(type(a) is not int or a not in range(4) for a in answers):
        raise ValueError("Invalid answer choice.")

    return sum(
        answer == question["answer"]
        for answer, question in zip(answers, QUESTIONS)
    )
