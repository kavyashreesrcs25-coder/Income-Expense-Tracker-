
// 1. Get HTML elements

const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const errorMessage = document.getElementById("error-message");

const filterButtons = document.querySelectorAll(".filter-btn");

const themeToggle = document.getElementById("theme-toggle");
const exportButton = document.getElementById("export-btn");
const categoryChart = document.getElementById("category-chart");


// 2. Load saved transactions

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let currentFilter = "all";


// 3. Format currency

const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);

};


// 4. Save transactions

const saveTransactions = () => {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

};


// 5. Update dashboard summary

const updateSummary = () => {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const currentBalance = income - expenses;

    totalIncome.textContent = formatCurrency(income);

    totalExpenses.textContent = formatCurrency(expenses);

    balance.textContent = formatCurrency(currentBalance);

};


// 6. Display transactions

const displayTransactions = () => {

    transactionList.innerHTML = "";

    const filteredTransactions = transactions.filter(item => {

        return currentFilter === "all" ||
               item.type === currentFilter;

    });

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found in this category.";

        transactionList.appendChild(message);

        return;

    }

    filteredTransactions.forEach(item => {

        const transaction = document.createElement("div");

        transaction.className = "transaction-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");

        title.textContent = item.description;

        const info = document.createElement("p");

        info.textContent = `${item.category} | ${item.date}`;

        details.appendChild(title);

        details.appendChild(info);

        const amount = document.createElement("span");

        amount.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatCurrency(item.amount);

        amount.className =
            item.type === "income" ? "income" : "expense";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            deleteTransaction(item.id);

        });

        transaction.appendChild(details);

        transaction.appendChild(amount);

        transaction.appendChild(deleteButton);

        transactionList.appendChild(transaction);

    });

};


// 7. Add transaction

transactionForm.addEventListener("submit", event => {

    event.preventDefault();

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const type = typeInput.value;

    const category = categoryInput.value;

    const date = dateInput.value;

    errorMessage.textContent = "";

    // Validate description

    if (!description) {

        errorMessage.textContent = "Please enter a description.";

        descriptionInput.focus();

        return;

    }

    // Validate amount

    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        errorMessage.textContent =
            "Please enter a valid positive amount.";

        amountInput.focus();

        return;

    }

    // Validate date

    if (!date) {

        errorMessage.textContent = "Please select a date.";

        dateInput.focus();

        return;

    }

    // Create transaction

    const newTransaction = {

        id: Date.now().toString() +
            Math.random().toString(16).slice(2),

        description,

        amount,

        type,

        category,

        date

    };

    transactions.push(newTransaction);

    saveTransactions();

    displayTransactions();

    updateSummary();

    updateCategoryChart();

    transactionForm.reset();

    errorMessage.textContent = "";

});


// 8. Delete transaction

const deleteTransaction = id => {

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();

    displayTransactions();

    updateSummary();

    updateCategoryChart();

};


// 9. Filter transactions

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        displayTransactions();

    });

});


// 10. Dark mode and light mode

const applyTheme = theme => {

    document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
    );

    themeToggle.textContent =
        theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";

};

let savedTheme = localStorage.getItem("theme") || "light";

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {

    savedTheme =
        document.body.classList.contains("dark-mode")
            ? "light"
            : "dark";

    localStorage.setItem("theme", savedTheme);

    applyTheme(savedTheme);

});


// 11. Category-wise expense chart

const updateCategoryChart = () => {

    categoryChart.innerHTML = "";

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    if (expenses.length === 0) {

        categoryChart.textContent =
            "No expense data available yet.";

        return;

    }

    const categoryTotals = {};

    expenses.forEach(item => {

        categoryTotals[item.category] =
            (categoryTotals[item.category] || 0) + item.amount;

    });

    const totalExpense = expenses.reduce(
        (total, item) => total + item.amount,
        0
    );

    Object.entries(categoryTotals).forEach(([category, amount]) => {

        const percentage = (amount / totalExpense) * 100;

        const chartRow = document.createElement("div");

        chartRow.className = "chart-row";

        const chartInfo = document.createElement("div");

        chartInfo.className = "chart-info";

        const categoryName = document.createElement("span");

        categoryName.textContent = category;

        const categoryAmount = document.createElement("span");

        categoryAmount.textContent =
            `${formatCurrency(amount)} (${percentage.toFixed(1)}%)`;

        chartInfo.appendChild(categoryName);

        chartInfo.appendChild(categoryAmount);

        const background = document.createElement("div");

        background.className = "chart-bar-background";

        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.width = `${percentage}%`;

        background.appendChild(bar);

        chartRow.appendChild(chartInfo);

        chartRow.appendChild(background);

        categoryChart.appendChild(chartRow);

    });

};


// 12. Export transactions to CSV

const exportCSV = () => {

    if (transactions.length === 0) {

        alert("No transactions available to export!");

        return;

    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [

        item.description,
        item.amount,
        item.type,
        item.category,
        item.date

    ]);

    const escapeCSV = value => {

        return `"${String(value).replace(/"/g, '""')}"`;

    };

    const csvContent = [
        headers,
        ...rows
    ]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "income-expense-transactions.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

};

exportButton.addEventListener("click", exportCSV);


// 13. Load saved data when page opens

displayTransactions();

updateSummary();

updateCategoryChart();
