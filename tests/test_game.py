import pytest
from game import QUESTIONS, get_questions, calculate_score


def test_question_count():
    assert len(get_questions()) == 10


def test_four_choices():
    assert all(len(q["choices"]) == 4 for q in get_questions())


def test_answers_are_hidden():
    assert all("answer" not in q for q in get_questions())


def test_perfect_score():
    assert calculate_score([q["answer"] for q in QUESTIONS]) == 10


def test_zero_score():
    assert calculate_score([(q["answer"] + 1) % 4 for q in QUESTIONS]) == 0


def test_partial_score():
    answers = [q["answer"] for q in QUESTIONS]
    answers[0] = (answers[0] + 1) % 4
    assert calculate_score(answers) == 9


def test_incomplete_quiz():
    with pytest.raises(ValueError):
        calculate_score([0, 1])


def test_invalid_choice():
    with pytest.raises(ValueError):
        calculate_score([5] * 10)


def test_invalid_answer_type():
    with pytest.raises(ValueError):
        calculate_score(["1"] * 10)


def test_boolean_answers_rejected():
    with pytest.raises(ValueError):
        calculate_score([True] * 10)
