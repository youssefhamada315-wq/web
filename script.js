// ── State ──────────────────────────────────────────
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentType  = 'expense';

// ── Init ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setCurrentMonth();
  renderAll();
});

// ── Helpers ────────────────────────────────────────
function save() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function formatMoney(amount) {
  return '$' + Math.abs(amount).toFixed(2);
}

function setCurrentMonth() {
  const now = new Date();
  const options = { month: 'long', year: 'numeric' };
  document.getElementById('currentMonth').textContent =
    now.toLocaleDateString('en-US', options);
}

function getCategoryEmoji(cat) {
  return cat.split(' ')[0]; // first part is the emoji
}

// ── Type Toggle ────────────────────────────────────
function setType(type) {
  currentType = type;

  document.getElementById('btnExpense').classList.toggle('active', type === 'expense');
  document.getElementById('btnIncome').classList.toggle('active',  type === 'income');
}

// ── Add Transaction ────────────────────────────────
function addTransaction() {
  const desc   = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const cat    = document.getElementById('category').value;

  // Validation
  if (!desc || isNaN(amount) || amount <= 0) {
    const btn = document.querySelector('.add-btn');
    btn.classList.remove('shake');
    void btn.offsetWidth; // reflow to restart animation
    btn.classList.add('shake');
    setTimeout(() => btn.classList.remove('shake'), 400);
    return;
  }

  const transaction = {
    id:     Date.now(),
    type:   currentType,
    desc,
    amount,
    category: cat,
    date:   new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  };

  transactions.unshift(transaction); // newest first
  save();
  renderAll();

  // Clear inputs
  document.getElementById('desc').value   = '';
  document.getElementById('amount').value = '';
}

// ── Delete ─────────────────────────────────────────
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  renderAll();
}

// ── Clear All ──────────────────────────────────────
function clearAll() {
  if (transactions.length === 0) return;
  if (!confirm('Delete all transactions?')) return;
  transactions = [];
  save();
  renderAll();
}

// ── Render ─────────────────────────────────────────
function renderAll() {
  renderStats();
  renderList();
}

function renderStats() {
  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('balance').textContent      = formatMoney(balance);
  document.getElementById('totalIncome').textContent  = formatMoney(income);
  document.getElementById('totalExpense').textContent = formatMoney(expense);
}

function renderList() {
  const list       = document.getElementById('transactionsList');
  const emptyState = document.getElementById('emptyState');

  // Clear existing items (keep empty state in DOM)
  list.innerHTML = '';

  if (transactions.length === 0) {
    list.appendChild(emptyState);
    return;
  }

  transactions.forEach(t => {
    const li = document.createElement('li');
    li.className = `transaction-item ${t.type}`;
    li.innerHTML = `
      <div class="t-icon">${getCategoryEmoji(t.category)}</div>
      <div class="t-info">
        <div class="t-desc">${t.desc}</div>
        <div class="t-cat">${t.category} · ${t.date}</div>
      </div>
      <span class="t-amount">${t.type === 'income' ? '+' : '-'}${formatMoney(t.amount)}</span>
      <button class="t-delete" onclick="deleteTransaction(${t.id})" title="Delete">✕</button>
    `;
    list.appendChild(li);
  });
}
