const questions = [
    {
        question: "Which keyword declares a block-scoped variable in JavaScript?",
        answers: ["var", "let", "int", "dim"],
        correct: 1
    },
    {
        question: "What does DOM stand for?",
        answers: ["Document Object Model", "Data Object Manager", "Digital Output Mode", "Document Order Method"],
        correct: 0
    },
    {
        question: "Which method selects an element by its ID?",
        answers: ["querySelector()", "getElement()", "getElementById()", "findById()"],
        correct: 2
    },
    {
        question: "What is the result of typeof null in JavaScript?",
        answers: ["'null'", "'undefined'", "'object'", "'boolean'"],
        correct: 2
    },
    {
        question: "Which array method creates a new array with transformed elements?",
        answers: ["forEach()", "filter()", "reduce()", "map()"],
        correct: 3
    }
];

const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const quizArea = document.getElementById("quiz-area");
const resultScreen = document.getElementById("result-screen");
const resultTitle = document.getElementById("result-title");
const resultScore = document.getElementById("result-score");
const restartBtn = document.getElementById("restart-btn");

let currentIndex = 0;
let score = 0;

function loadQuestion() {
    const q = questions[currentIndex];
    questionText.textContent = q.question;
    answersContainer.innerHTML = "";

    const progress = ((currentIndex) / questions.length) * 100;
    progressFill.style.width = progress + "%";
    progressText.textContent = `Question ${currentIndex + 1} of ${questions.length}`;

    q.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.classList.add("btn");
        button.textContent = answer;
        button.addEventListener("click", () => selectAnswer(index, button));
        answersContainer.appendChild(button);
    });
}

function selectAnswer(selected, clickedBtn) {
    const q = questions[currentIndex];
    const buttons = answersContainer.querySelectorAll(".btn");

    buttons.forEach(btn => btn.classList.add("disabled"));

    if (selected === q.correct) {
        clickedBtn.classList.add("correct");
        score++;
    } else {
        clickedBtn.classList.add("wrong");
        buttons[q.correct].classList.add("correct");
    }

    setTimeout(() => {
        currentIndex++;
        if (currentIndex < questions.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 1000);
}

function showResults() {
    quizArea.classList.add("hidden");
    resultScreen.classList.remove("hidden");
    progressFill.style.width = "100%";

    const pct = Math.round((score / questions.length) * 100);

    if (pct >= 80) {
        resultTitle.textContent = "Excellent!";
    } else if (pct >= 50) {
        resultTitle.textContent = "Good effort!";
    } else {
        resultTitle.textContent = "Keep practicing!";
    }

    resultScore.textContent = `You scored ${score} out of ${questions.length} (${pct}%)`;
}

function restartQuiz() {
    currentIndex = 0;
    score = 0;
    resultScreen.classList.add("hidden");
    quizArea.classList.remove("hidden");
    loadQuestion();
}

restartBtn.addEventListener("click", restartQuiz);

loadQuestion();
