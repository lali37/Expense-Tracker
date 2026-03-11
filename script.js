// ==== Data & Local Storage ====
const STORAGE_KEY = "expense-tracker-transactions-v1";
let transactions = [];

function loadTransactions() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// ==== DOM Elements ====
const balanceEl = document.getElementById("balance");
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const historyEl = document.getElementById("history");
const emptyStateEl = document.getElementById("emptyState");

const form = document.getElementById("transactionForm");
const descInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const typeToggle = document.getElementById("typeToggle");

const descError = document.getElementById("descriptionError");
const amountError = document.getElementById("amountError");

const clearAllBtn = document.getElementById("clearAllBtn");
const dateDisplay = document.getElementById("dateDisplay");

// ==== Helpers ====
function formatCurrency(value) {
  return "₹" + Number(value).toFixed(2);
}

function formatDate(timestamp) {
  const d = new Date(timestamp);
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function updateHeaderDate() {
  const now = new Date();
  dateDisplay.textContent = now.toLocaleDateString(undefined, {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

// ==== Render Functions ====
function updateSummary() {
  const amounts = transactions.map((t) =>
    t.type === "income" ? t.amount : -t.amount
  );
  const balance = amounts.reduce((acc, v) => acc + v, 0);

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  balanceEl.textContent = formatCurrency(balance);
  balanceEl.classList.toggle("negative", balance < 0);
  balanceEl.classList.toggle("positive", balance >= 0);

  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpenseEl.textContent = formatCurrency(totalExpense);
}

function renderHistory() {
  historyEl.innerHTML = "";

  if (!transactions.length) {
    emptyStateEl.style.display = "block";
    return;
  }
  emptyStateEl.style.display = "none";

  const sorted = [...transactions].sort((a, b) => b.createdAt - a.createdAt);

  for (const tx of sorted) {
    const li = document.createElement("li");
    li.className = "transaction " + tx.type;

    const main = document.createElement("div");
    main.className = "transaction-main";

    const title = document.createElement("div");
    title.className = "transaction-title";
    title.textContent = tx.description;

    const meta = document.createElement("div");
    meta.className = "transaction-meta";
    meta.textContent = formatDate(tx.createdAt);

    main.appendChild(title);
    main.appendChild(meta);

    const amountEl = document.createElement("div");
    amountEl.className =
      "transaction-amount " + (tx.type === "income" ? "income" : "expense");
    const sign = tx.type === "income" ? "+" : "-";
    amountEl.textContent = sign + formatCurrency(tx.amount);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.innerHTML = "×";
    delBtn.title = "Delete";
    delBtn.addEventListener("click", () => deleteTransaction(tx.id));

    li.appendChild(main);
    li.appendChild(amountEl);
    li.appendChild(delBtn);

    historyEl.appendChild(li);
  }
}

function renderAll() {
  updateSummary();
  renderHistory();
}

// ==== Actions ====
function addTransaction({ type, description, amount }) {
  const tx = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    type,
    description,
    amount: Number(amount),
    createdAt: Date.now(),
  };
  transactions.push(tx);
  saveTransactions();
  renderAll();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  renderAll();
}

function clearAllTransactions() {
  if (!transactions.length) return;
  const ok = confirm("Clear all transactions?");
  if (!ok) return;
  transactions = [];
  saveTransactions();
  renderAll();
}

// ==== Event Listeners ====
typeToggle.addEventListener("click", (e) => {
  const option = e.target.closest(".type-option");
  if (!option) return;
  const selectedType = option.dataset.type;
  typeInput.value = selectedType;

  const [incomeBtn, expenseBtn] = typeToggle.children;
  incomeBtn.classList.toggle("active-income", selectedType === "income");
  expenseBtn.classList.toggle("active-expense", selectedType === "expense");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value === "expense" ? "expense" : "income";

  let valid = true;
  descError.textContent = "";
  amountError.textContent = "";

  if (!description) {
    descError.textContent = "Please enter a description.";
    valid = false;
  }

  if (Number.isNaN(amount) || amount <= 0) {
    amountError.textContent = "Amount must be greater than 0.";
    valid = false;
  }

  if (!valid) return;

  addTransaction({ type, description, amount });
  form.reset();
  amountInput.value = "";
  descInput.value = "";
});

clearAllBtn.addEventListener("click", clearAllTransactions);

// ==== Init ====
(function init() {
  updateHeaderDate();
  transactions = loadTransactions();
  renderAll();
})();