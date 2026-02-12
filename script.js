let quizData = [];
let currentSubject = 0;
let currentQuestionIndex = 0;
let score = 0;
let timerInterval;
let timeLeft = 15;
let selectedAnswer = null;
let currentUser = null;

const loginContainer = document.getElementById("loginContainer");
const loginBtn = document.getElementById("loginBtn");
const usernameInput = document.getElementById("usernameInput");
const subjectsDiv = document.getElementById("subjects");
const questionsDiv = document.getElementById("questions");
const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("nextbutton");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const feedbackEl = document.getElementById("feedback");
const homePage = document.getElementById("homePage");
const homeBtn = document.getElementById("homeBtn");
const logoutBtn = document.getElementById("logoutBtn");
const leaderboardList = document.getElementById("leaderboardList");


/* ================= FETCH JSON ================= */

fetch("quiz.json")
  .then(res => res.json())
  .then(data => {
    quizData = data.subjects;
  });

/* ================= SUBJECT CLICK ================= */

document.querySelectorAll(".section").forEach(section => {
  section.addEventListener("click", () => {

    if (quizData.length === 0) {
      alert("Questions are still loading. Please wait.");
      return;
    }

    currentSubject = section.dataset.section;
    startQuiz();
  });
});


/* ================= START QUIZ ================= */

function startQuiz() {
  homePage.style.display = "none";
  questionsDiv.style.display = "block";

  currentQuestionIndex = 0;
  score = 0;

  shuffleArray(quizData[currentSubject].questions);
  loadQuestion();
}

/* ================= LOAD QUESTION ================= */

function loadQuestion() {
  resetState();
  startTimer();

  const currentQuestion =
    quizData[currentSubject].questions[currentQuestionIndex];

  questionEl.innerText = currentQuestion.question;

  // Shuffle options
  const shuffledOptions = [...currentQuestion.options];
  shuffleArray(shuffledOptions);

  shuffledOptions.forEach(option => {
    const button = document.createElement("button");
    button.innerText = option;

    button.addEventListener("click", () => {
      selectAnswer(button, option, currentQuestion);
    });

    answersEl.appendChild(button);
  });

  scoreEl.innerText = `Score: ${score}`;
}

/* ================= SELECT ANSWER ================= */
function selectAnswer(button, selectedOption, question) {

  const correctAnswer = question.options[question.answer];

  Array.from(answersEl.children).forEach(btn => {
    btn.disabled = true;

    if (btn.innerText === correctAnswer) {
      btn.style.backgroundColor = "green";
      btn.style.color = "white";
    }

    if (btn.innerText === selectedOption &&
        selectedOption !== correctAnswer) {
      btn.style.backgroundColor = "red";
      btn.style.color = "white";
    }
  });

  if (selectedOption === correctAnswer) {
    score++;
    feedbackEl.innerHTML = "Correct Answer ✅";
    feedbackEl.className = "correct-text";
  } else {
    feedbackEl.innerHTML =
      `Wrong Answer ❌ <br> Correct Answer: <b>${correctAnswer}</b>`;
    feedbackEl.className = "wrong-text";
  }

  scoreEl.innerText = `Score: ${score}`;
  clearInterval(timerInterval);
}


/* ================= NEXT BUTTON ================= */

nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;

  if (currentQuestionIndex <
      quizData[currentSubject].questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
});

/* ================= TIMER ================= */

function startTimer() {
  timeLeft = 15;
  timerEl.innerText = `Time: ${timeLeft}s`;

  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.innerText = `Time: ${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      autoMoveNext();
    }
  }, 1000);
}

function autoMoveNext() {
  currentQuestionIndex++;

  if (currentQuestionIndex <
      quizData[currentSubject].questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

function showResult() {

    let users = JSON.parse(localStorage.getItem("quizUsers"));
    const subjectName = quizData[currentSubject].name;

    const previousHighScore =
        users[currentUser][subjectName] || 0;

    if (score > previousHighScore) {
        users[currentUser][subjectName] = score;
        localStorage.setItem("quizUsers",
            JSON.stringify(users));
    }

    const highestScore = users[currentUser][subjectName];

    questionsDiv.innerHTML = `
        <h2>Quiz Completed 🎉</h2>
        <p>Your Score: ${score} / 10</p>
        <p>Highest Score (${subjectName}): ${highestScore}</p>
        <button id="restartBtn">Go To Home</button>
    `;
    updateLeaderboard();

    document.getElementById("restartBtn")
        .addEventListener("click", () => {

            questionsDiv.style.display = "none";
            homePage.style.display = "block";

            // reset question section UI
            questionsDiv.innerHTML = `
                <div style="display:flex; justify-content: space-between;">
                    <button id="homeBtn">Home</button>
                    <div id="timer"></div>
                </div>
                <div id="score"></div>
                <div id="question"></div>
                <div id="answers"></div>
                <div id="feedback"></div>
                <button id="nextbutton">Next</button>
            `;

            location.reload(); // simplest safe reset
        });
}



/* ================= RESET ================= */

function resetState() {
  clearInterval(timerInterval);
  selectedAnswer = null;
  answersEl.innerHTML = "";
  feedbackEl.innerHTML = "";
}


/* ================= SHUFFLE FUNCTION ================= */

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] =
      [array[j], array[i]];
  }
}

loginBtn.addEventListener("click", () => {

    const username = usernameInput.value.trim();

    if (username === "") {
        alert("Please enter username");
        return;
    }

    currentUser = username;

    if (!localStorage.getItem("quizUsers")) {
        localStorage.setItem("quizUsers", JSON.stringify({}));
    }

    let users = JSON.parse(localStorage.getItem("quizUsers"));

    if (!users[currentUser]) {
        users[currentUser] = {};
        localStorage.setItem("quizUsers", JSON.stringify(users));
    }

    loginContainer.style.display = "none";
    homePage.style.display = "block";
    updateLeaderboard();
});


homeBtn.addEventListener("click", () => {

    clearInterval(timerInterval);

    questionsDiv.style.display = "none";
    homePage.style.display = "block";

});

logoutBtn.addEventListener("click", () => {

    currentUser = null;

    homePage.style.display = "none";
    loginContainer.style.display = "block";

});

function updateLeaderboard() {

    const leaderboardList = document.getElementById("leaderboardList");
    leaderboardList.innerHTML = "";

    // Get users data
    let users = JSON.parse(localStorage.getItem("quizUsers")) || {};

    let leaderboardData = [];

    // Prepare leaderboard array
    for (let user in users) {

        let subjectScores = users[user];
        let totalScore = 0;

        for (let subject in subjectScores) {
            totalScore += subjectScores[subject];
        }

        leaderboardData.push({
            username: user,
            total: totalScore,
            subjects: subjectScores
        });
    }

    // Sort highest score first
    leaderboardData.sort((a, b) => b.total - a.total);

    // Take top 5 only
    leaderboardData = leaderboardData.slice(0, 5);

    let currentUser = localStorage.getItem("currentUser");

    // Display leaderboard
    leaderboardData.forEach((player, index) => {

        let li = document.createElement("li");

        // Subject-wise text
        let subjectText = "";
        for (let subject in player.subjects) {
            subjectText += `${subject}: ${player.subjects[subject]} | `;
        }

        // Medal emojis
        let medal = "";
        if (index === 0) medal = "🥇 ";
        else if (index === 1) medal = "🥈 ";
        else if (index === 2) medal = "🥉 ";

        li.innerHTML = `
            ${medal}<strong>${index + 1}. ${player.username}</strong><br>
            Total Score: ${player.total}<br>
            <small>${subjectText}</small>
        `;

        // Highlight current user
        if (player.username === currentUser) {
            li.style.background = "#d4edda";
            li.style.borderRadius = "8px";
            li.style.padding = "8px";
        }

        leaderboardList.appendChild(li);
    });

    // If no users found
    if (leaderboardData.length === 0) {
        leaderboardList.innerHTML = "<li>No scores available yet.</li>";
    }

}
