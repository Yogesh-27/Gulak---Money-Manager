// ================== STATE ==================
let transactions = JSON.parse(localStorage.getItem("tx")) || [];
let currentType = "credit";
let currentFilter = "all";


// ================== INIT ==================
document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  renderAll();
});


// ================== EVENT BINDING ==================
function bindEvents() {

  // OPEN MODAL
  document.querySelector(".btn-add")
    .addEventListener("click", () => openModal());

  // CLOSE MODAL BUTTON
  document.querySelector(".btn-cancel")
    .addEventListener("click", closeModal);

  // BACKDROP CLICK
  document.getElementById("modal")
    .addEventListener("click", handleBackdropClick);

  // SUBMIT
  document.getElementById("submit-btn")
    .addEventListener("click", addTransaction);

  // TYPE BUTTONS
  document.getElementById("type-credit")
    .addEventListener("click", () => setType("credit"));

  document.getElementById("type-debit")
    .addEventListener("click", () => setType("debit"));

  // FILTER BUTTONS
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      filterTx(btn.dataset.filter, btn);
    });
  });
}


// ================== MODAL ==================
function openModal() {
  document.getElementById("modal").classList.add("open");
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
}

function handleBackdropClick(e) {
  if (e.target.id === "modal") closeModal();
}


// ================== TYPE ==================
function setType(type) {
  currentType = type;

  const creditBtn = document.getElementById("type-credit");
  const debitBtn = document.getElementById("type-debit");
  const submitBtn = document.getElementById("submit-btn");

  creditBtn.classList.remove("credit-active");
  debitBtn.classList.remove("debit-active");

  if (type === "credit") {
    creditBtn.classList.add("credit-active");
    submitBtn.textContent = "Add Credit";
    submitBtn.className = "btn-submit submit-credit";
  } else {
    debitBtn.classList.add("debit-active");
    submitBtn.textContent = "Add Debit";
    submitBtn.className = "btn-submit submit-debit";
  }
}


// ================== ADD ==================
function addTransaction() {

  const desc = document.getElementById("tx-desc").value.trim();
  const amount = parseFloat(document.getElementById("tx-amount").value);
  const category = document.getElementById("tx-category").value;
  const date = document.getElementById("tx-date").value;

  // VALIDATION
  if (!desc || isNaN(amount) || amount <= 0 || !date) {
    showToast("Enter valid data", "red");
    return;
  }

  const tx = {
    id: Date.now(),
    desc,
    amount,
    category,
    date,
    type: currentType
  };

  transactions.push(tx);

  saveAndRender();

  closeModal();
  resetForm();

  showToast("Transaction Added", "green");
}


// ================== DELETE ==================
function deleteTx(id) {
  transactions = transactions.filter(tx => tx.id !== id);
  saveAndRender();
  showToast("Deleted", "red");
}


// ================== FILTER ==================
function filterTx(type, btn) {
  currentFilter = type;

  document.querySelectorAll(".filter-btn")
    .forEach(b => b.classList.remove("active"));

  btn.classList.add("active");

  renderTransactions();
}


// ================== STORAGE ==================
function saveAndRender() {
  localStorage.setItem("tx", JSON.stringify(transactions));
  renderAll();
}


// ================== RENDER ==================
function renderAll() {
  renderTransactions();
  updateStats();
  renderChart();
}


// ================== TRANSACTIONS ==================
function renderTransactions() {

  const list = document.getElementById("tx-list");

  let filtered = transactions;

  if (currentFilter !== "all") {
    filtered = transactions.filter(tx => tx.type === currentFilter);
  }

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">No transactions</div>`;
    return;
  }

  list.innerHTML = filtered.map(tx => `
    <div class="tx-item ${tx.type}">
      <div class="tx-info">
        <div class="tx-name">${tx.desc}</div>
        <div class="tx-meta">
          <span>${tx.category}</span>
          <span>${tx.date}</span>
        </div>
      </div>

      <div class="tx-amount">
        ${tx.type === "credit" ? "+" : "-"}₹${tx.amount}
      </div>

      <button class="delete-btn" data-id="${tx.id}">❌</button>
    </div>
  `).join("");

  // DELETE EVENT BINDING (AFTER RENDER)
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      deleteTx(Number(btn.dataset.id));
    });
  });
}


// ================== STATS ==================
function updateStats() {

  let income = 0;
  let expense = 0;

  transactions.forEach(tx => {
    if (tx.type === "credit") income += tx.amount;
    else expense += tx.amount;
  });

  document.getElementById("income-display").textContent = income.toFixed(2);
  document.getElementById("expense-display").textContent = expense.toFixed(2);
  document.getElementById("balance-display").textContent = (income - expense).toFixed(2);
}


// ================== CHART ==================
function renderChart() {

  const chart = document.getElementById("bar-chart");
  chart.innerHTML = "";

  let months = {};

  transactions.forEach(tx => {
    let m = tx.date.slice(5, 7);

    if (!months[m]) {
      months[m] = { credit: 0, debit: 0 };
    }

    months[m][tx.type] += tx.amount;
  });

  const maxValue = Math.max(
    ...Object.values(months).flatMap(m => [m.credit, m.debit]),
    1
  );

  Object.keys(months).forEach(m => {

    const data = months[m];

    const creditHeight = (data.credit / maxValue) * 120;
    const debitHeight = (data.debit / maxValue) * 120;

    chart.innerHTML += `
      <div class="bar-group">
        <div class="bar bar-income" style="height:${creditHeight}px"></div>
        <div class="bar bar-expense" style="height:${debitHeight}px"></div>
        <div class="bar-month">${m}</div>
      </div>
    `;
  });
}


// ================== FORM RESET ==================
function resetForm() {
  document.getElementById("tx-desc").value = "";
  document.getElementById("tx-amount").value = "";
  document.getElementById("tx-date").value = "";
}


// ================== TOAST ==================
function showToast(msg, color) {

  let toast = document.getElementById("toast");

  if (!toast) return;

  const dot = document.getElementById("toast-dot");
  const msgEl = document.getElementById("toast-msg");

  msgEl.textContent = msg;
  dot.style.background = color;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}