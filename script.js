const friendForm = document.getElementById('friend-form');
const friendNameInput = document.getElementById('friend-name');
const friendList = document.getElementById('friend-list');
const paidBySelect = document.getElementById('paid-by');

const expenseForm = document.getElementById('expense-form');
const expenseNameInput = document.getElementById('expense-name');
const expenseAmountInput = document.getElementById('expense-amount');
const expenseDateInput = document.getElementById('expense-date');
const expenseList = document.getElementById('expense-list');

const settleModal = document.getElementById('settle-modal');
const closeModal = document.getElementById('close-modal');
const modalText = document.getElementById('modal-text');
const payBtn = document.getElementById('pay-btn');
const paymentSuccess = document.getElementById('payment-success');

let friends = JSON.parse(localStorage.getItem('friends')) || [];
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

function displayFriends() {
  friendList.innerHTML = '';
  friends.forEach((friend, index) => {
    const li = document.createElement('li');
    li.textContent = friend;
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'btn';
    removeBtn.style.background = '#f44336';
    removeBtn.style.marginLeft = '0.5rem';
    removeBtn.onclick = () => {
      friends.splice(index, 1);
      localStorage.setItem('friends', JSON.stringify(friends));
      displayFriends();
      updatePaidByOptions();
      updateSummary();
    };
    li.appendChild(removeBtn);
    friendList.appendChild(li);
  });
  updatePaidByOptions();
}

function updatePaidByOptions() {
  paidBySelect.innerHTML = '<option value="" disabled selected>Paid By</option>';
  friends.forEach(f => {
    const option = document.createElement('option');
    option.value = f;
    option.textContent = f;
    paidBySelect.appendChild(option);
  });
}

friendForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = friendNameInput.value.trim();
  if(name && !friends.includes(name)) {
    friends.push(name);
    localStorage.setItem('friends', JSON.stringify(friends));
    displayFriends();
    friendNameInput.value = '';
    updateSummary();
  }
});

function displayExpenses() {
  expenseList.innerHTML = '';
  if(expenses.length === 0){
    expenseList.innerHTML = '<p>No expenses added yet.</p>';
    return;
  }

  expenses.sort((a,b) => new Date(b.date) - new Date(a.date));

  expenses.forEach((exp, index) => {
    const div = document.createElement('div');
    div.className = 'expense-item';
    const d = new Date(exp.date);
    const formattedDate = `${d.getDate()}-${d.getMonth()+1}-${d.getFullYear()}`;
    div.textContent = `${exp.name}: ₹${exp.amount} (Paid by ${exp.paidBy}) - ${formattedDate}`;
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'btn';
    removeBtn.style.background = '#f44336';
    removeBtn.style.marginLeft = '0.5rem';
    removeBtn.onclick = () => {
      expenses.splice(index,1);
      localStorage.setItem('expenses', JSON.stringify(expenses));
      displayExpenses();
      updateSummary();
    };
    div.appendChild(removeBtn);
    expenseList.appendChild(div);
  });
}

expenseForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = expenseNameInput.value.trim();
  const amount = parseFloat(expenseAmountInput.value);
  const paidBy = paidBySelect.value;
  const date = expenseDateInput.value;
  if(name && amount > 0 && friends.length > 0 && paidBy && date){
    const splitAmount = (amount / friends.length).toFixed(2);
    const expense = { name, amount, paidBy, splitAmount, date };
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    displayExpenses();
    updateSummary();
    expenseNameInput.value = '';
    expenseAmountInput.value = '';
    expenseDateInput.value = '';
    paidBySelect.value = '';
  }
});

function updateSummary(){
  const summaryContent = document.getElementById('summary-content');
  summaryContent.innerHTML = '';
  if(expenses.length === 0){
    summaryContent.innerHTML = '<p>No expenses yet. Add one above 👆</p>';
    return;
  }

  const balances = {};
  friends.forEach(f => balances[f] = 0);

  expenses.forEach(exp => {
    const split = parseFloat(exp.splitAmount);
    friends.forEach(f => {
      if(f === exp.paidBy){
        balances[f] += split * (friends.length - 1);
      } else {
        balances[f] -= split;
      }
    });
  });

  for(const [friend, balance] of Object.entries(balances)){
    const p = document.createElement('p');
    if(balance >= 0){
      p.textContent = `${friend} should receive ₹${balance.toFixed(2)}`;
      p.style.color = '#00c853';
    } else {
      p.textContent = `${friend} owes ₹${(-balance).toFixed(2)}`;
      p.style.color = '#f44336';
      const btn = document.createElement('button');
      btn.textContent = 'Settle';
      btn.className = 'btn';
      btn.style.marginLeft = '0.5rem';
      btn.onclick = () => openSettleModal(friend, -balance);
      p.appendChild(btn);
    }
    summaryContent.appendChild(p);
  }
}

function openSettleModal(friend, amount){
  modalText.textContent = `${friend} owes ₹${amount.toFixed(2)}`;
  paymentSuccess.style.display = 'none';
  settleModal.style.display = 'block';
}

closeModal.onclick = () => settleModal.style.display = 'none';
window.onclick = (e) => { if(e.target == settleModal) settleModal.style.display = 'none'; }
payBtn.onclick = () => {
  paymentSuccess.style.display = 'block';
  setTimeout(() => { settleModal.style.display = 'none'; updateSummary(); }, 1500);
}

displayFriends();
displayExpenses();
updateSummary();
