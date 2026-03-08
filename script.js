// Dummy user data (simulate backend)
const users = {
  alice: { password: "password123", balance: 500, history: [] },
  bob: { password: "mypassword", balance: 300, history: [] },
};

let currentUser = null;
let logoutTimer = null;

const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const loginContainer = document.getElementById("login-container");
const dashboard = document.getElementById("dashboard");
const userNameDisplay = document.getElementById("user-name");
const balanceDisplay = document.getElementById("balance");
const transactionHistory = document.getElementById("transaction-history");

function resetLogoutTimer() {
  if (logoutTimer) clearTimeout(logoutTimer);
  logoutTimer = setTimeout(() => {
    alert("Session timed out due to inactivity.");
    logout();
  }, 60 * 1000); // 1 min timeout
}

function updateDashboard() {
  balanceDisplay.textContent = users[currentUser].balance.toFixed(2);
  userNameDisplay.textContent = currentUser;

  // Clear transaction history
  transactionHistory.innerHTML = "";
  users[currentUser].history.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = `${t.type} $${t.amount.toFixed(2)}${t.to ? " to " + t.to : ""} (${new Date(t.date).toLocaleString()})`;
    transactionHistory.appendChild(li);
  });
}

function addTransaction(type, amount, to = null) {
  users[currentUser].history.unshift({
    type,
    amount,
    to,
    date: Date.now(),
  });
}

function logout() {
  currentUser = null;
  loginContainer.classList.remove("hidden");
  dashboard.classList.add("hidden");
  loginError.textContent = "";
  clearTimeout(logoutTimer);
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  if (users[username] && users[username].password === password) {
    currentUser = username;
    loginContainer.classList.add("hidden");
    dashboard.classList.remove("hidden");
    updateDashboard();
    resetLogoutTimer();
  } else {
    loginError.textContent = "Invalid username or password.";
  }
});

document.getElementById("deposit-btn").addEventListener("click", () => {
  resetLogoutTimer();
  const amountInput = document.getElementById("deposit-amount");
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    alert("Enter a valid amount to deposit.");
    return;
  }
  users[currentUser].balance += amount;
  addTransaction("Deposit", amount);
  updateDashboard();
  amountInput.value = "";
});

document.getElementById("withdraw-btn").addEventListener("click", () => {
  resetLogoutTimer();
  const amountInput = document.getElementById("withdraw-amount");
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    alert("Enter a valid amount to withdraw.");
    return;
  }
  if (users[currentUser].balance < amount) {
    alert("Insufficient funds.");
    return;
  }
  users[currentUser].balance -= amount;
  addTransaction("Withdraw", amount);
  updateDashboard();
  amountInput.value = "";
});

document.getElementById("transfer-btn").addEventListener("click", () => {
  resetLogoutTimer();
  const toUser = document.getElementById("transfer-user").value.trim().toLowerCase();
  const amountInput = document.getElementById("transfer-amount");
  const amount = parseFloat(amountInput.value);

  if (!users[toUser]) {
    alert("Recipient user does not exist.");
    return;
  }
  if (toUser === currentUser) {
    alert("Cannot transfer money to yourself.");
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert("Enter a valid amount to transfer.");
    return;
  }
  if (users[currentUser].balance < amount) {
    alert("Insufficient funds.");
    return;
  }

  users[currentUser].balance -= amount;
  users[toUser].balance += amount;

  addTransaction("Transfer sent", amount, toUser);
  users[toUser].history.unshift({
    type: "Transfer received",
    amount,
    to: currentUser,
    date: Date.now(),
  });

  updateDashboard();
  amountInput.value = "";
  document.getElementById("transfer-user").value = "";
});

document.getElementById("logout-btn").addEventListener("click", () => {
  logout();
});

// Reset logout timer on user interactions
document.body.addEventListener("click", resetLogoutTimer);
document.body.addEventListener("keydown", resetLogoutTimer);