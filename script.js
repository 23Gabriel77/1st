// ---------- NAVIGATION BETWEEN SECTIONS ----------
function showSection(sectionId, btn) {
  // Hide all sections
  const sections = document.querySelectorAll(".section");
  sections.forEach(sec => sec.classList.remove("active"));

  // Remove active class from all nav buttons
  const navButtons = document.querySelectorAll("nav button");
  navButtons.forEach(b => b.classList.remove("active"));

  // Show clicked section and set button active
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add("active");
  }
  if (btn) {
    btn.classList.add("active");
  }
}

// ---------- SIMPLE LOCALSTORAGE "DATABASE" ----------
const USERS_KEY = "biolearn_users";

// Load users from localStorage
function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

// Save users to localStorage
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ---------- SIGNUP ----------
function signupUser(event) {
  event.preventDefault();

  const usernameInput = document.getElementById("signup-username");
  const passwordInput = document.getElementById("signup-password");
  const msg = document.getElementById("signup-message");

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  msg.textContent = "";
  msg.style.color = "red";

  if (username.length < 3) {
    msg.textContent = "Username must be at least 3 characters.";
    return false;
  }
  if (password.length < 4) {
    msg.textContent = "Password must be at least 4 characters.";
    return false;
  }

  const users = getUsers();
  const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase());

  if (exists) {
    msg.textContent = "Username already exists. Choose another.";
    return false;
  }

  users.push({ username, password });
  saveUsers(users);

  msg.style.color = "green";
  msg.textContent = "Account created! You can now log in.";

  // Clear inputs
  usernameInput.value = "";
  passwordInput.value = "";

  // Optionally auto-switch back to login
  setTimeout(() => {
    showLogin();
  }, 1000);

  return false;
}

// ---------- LOGIN ----------
function loginUser(event) {
  event.preventDefault();

  const usernameInput = document.getElementById("login-username");
  const passwordInput = document.getElementById("login-password");
  const msg = document.getElementById("login-message");

  const loginName = usernameInput.value.trim();
  const password = passwordInput.value;

  msg.textContent = "";
  msg.style.color = "red";

  const users = getUsers();
  const found = users.find(
    u =>
      (u.username.toLowerCase() === loginName.toLowerCase()) &&
      u.password === password
  );

  if (!found) {
    msg.textContent = "Invalid username or password.";
    return false;
  }

  msg.style.color = "green";
  msg.textContent = "Login successful!";

  // Remember "logged in" user in localStorage
  localStorage.setItem("biolearn_current_user", found.username);

  // Show welcome and hide login area
  showWelcomeUser(found.username);

  // Clear inputs
  usernameInput.value = "";
  passwordInput.value = "";

  return false;
}

// ---------- TOGGLE LOGIN / SIGNUP CARDS ----------
function showSignup() {
  document.getElementById("card-login").style.display = "none";
  document.getElementById("card-signup").style.display = "block";
}

function showLogin() {
  document.getElementById("card-signup").style.display = "none";
  document.getElementById("card-login").style.display = "block";
}

// ---------- WELCOME USER ----------
function showWelcomeUser(username) {
  const loginArea = document.getElementById("login-area");
  const welcome = document.getElementById("welcome-user");

  if (loginArea && welcome) {
    loginArea.style.display = "none";
    welcome.style.display = "block";
    welcome.innerHTML = `
      <div class="section-card">
        <h2>Welcome, ${username}!</h2>
        <p>You are now logged in to BioLearn. Explore topics and try the quizzes.</p>
        <button onclick="logoutUser()">Log out</button>
      </div>
    `;
  }
}

function logoutUser() {
  localStorage.removeItem("biolearn_current_user");
  const loginArea = document.getElementById("login-area");
  const welcome = document.getElementById("welcome-user");

  if (loginArea && welcome) {
    loginArea.style.display = "block";
    welcome.style.display = "none";
    welcome.innerHTML = "";
  }
}

// Check login state on page load
window.addEventListener("DOMContentLoaded", () => {
  const current = localStorage.getItem("biolearn_current_user");
  if (current) {
    showWelcomeUser(current);
  }
  loadQuiz();
});

// ---------- TOPIC DETAILS ----------
const topicContent = {
  "Cells": `
    <h3>Cells</h3>
    <p>Cells are the basic structural and functional units of life. They contain organelles like the nucleus, mitochondria, and ribosomes.</p>
  `,
  "Genetics": `
    <h3>Genetics</h3>
    <p>Genetics is the study of heredity and variation in organisms, involving DNA, genes, chromosomes, and inheritance patterns.</p>
  `,
  "Ecology": `
    <h3>Ecology</h3>
    <p>Ecology explores how organisms interact with each other and with their environment, from populations to entire ecosystems.</p>
  `,
  "Human Body": `
    <h3>Human Body</h3>
    <p>The human body consists of systems such as the circulatory, respiratory, digestive, and nervous systems working together.</p>
  `,
  "Evolution": `
    <h3>Evolution</h3>
    <p>Evolution explains how species change over time through mechanisms like natural selection and genetic drift.</p>
  `
};

function showTopicDetail(topicName) {
  const container = document.getElementById("topicDetail");
  if (!container) return;

  const content = topicContent[topicName] || "<p>Details coming soon.</p>";
  container.innerHTML = content;
}

// ---------- SIMPLE BIOLOGY QUIZ ----------
const quizQuestions = [
  {
    question: "What is the basic unit of life?",
    options: ["Atom", "Cell", "Tissue", "Organ"],
    answer: 1
  },
  {
    question: "Which molecule carries genetic information?",
    options: ["Protein", "DNA", "Lipid", "Glucose"],
    answer: 1
  },
  {
    question: "Which organ pumps blood through the body?",
    options: ["Lungs", "Brain", "Heart", "Liver"],
    answer: 2
  },
  {
    question: "Which process do plants use to make food?",
    options: ["Respiration", "Photosynthesis", "Digestion", "Fermentation"],
    answer: 1
  }
];

function loadQuiz() {
  const quizDiv = document.getElementById("quizContent");
  if (!quizDiv) return;

  let html = "<form id='quiz-form'>";
  quizQuestions.forEach((q, index) => {
    html += `<div class="quiz-question">
      <p><strong>Q${index + 1}.</strong> ${q.question}</p>
      ${q.options
        .map(
          (opt, i) => `
          <label>
            <input type="radio" name="q${index}" value="${i}">
            ${opt}
          </label><br>`
        )
        .join("")}
    </div>`;
  });

  html += `
    <button type="submit" class="login-btn" style="margin-top:10px;">Submit Quiz</button>
    <div id="quiz-result" class="msg" style="margin-top:10px;"></div>
  </form>`;

  quizDiv.innerHTML = html;

  const form = document.getElementById("quiz-form");
  form.addEventListener("submit", gradeQuiz);
}

function gradeQuiz(event) {
  event.preventDefault();
  let score = 0;

  quizQuestions.forEach((q, index) => {
    const selected = document.querySelector(`input[name="q${index}"]:checked`);
    if (selected && parseInt(selected.value, 10) === q.answer) {
      score++;
    }
  });

  const resultDiv = document.getElementById("quiz-result");
  resultDiv.textContent = `You scored ${score} out of ${quizQuestions.length}.`;
}
