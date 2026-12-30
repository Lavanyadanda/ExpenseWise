import { useState } from "react";

import {
  Utensils,
  Car,
  ShoppingBag,
  Home,
  HeartPulse,
  Receipt,
  Trash2,
  Pencil,
  ShoppingCart,
  GraduationCap,
  Film,
  UserRound,
  Plane,
  Gift,
  Zap,
  Wallet,
  Search,
  Filter,
  ArrowUpDown
} from "lucide-react";

import {
  deleteExpense,
  updateExpense
} from "../services/expenseService";

import { usePreferences } from "../context/PreferencesContext";

function RecentTransactions({
  transactions = [],
  onExpenseDeleted
}) {
  const { formatCurrency, formatDate } = usePreferences();

  const [deletingId, setDeletingId] = useState(null);

  const [editingExpense, setEditingExpense] = useState(null);
  const [editExpenseName, setEditExpenseName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const icons = {
    "Food & Dining": Utensils,
    Groceries: ShoppingCart,
    Transportation: Car,
    Shopping: ShoppingBag,
    "Bills & Utilities": Zap,
    Housing: Home,
    Healthcare: HeartPulse,
    Education: GraduationCap,
    Entertainment: Film,
    "Personal Care": UserRound,
    Travel: Plane,
    "Gifts & Donations": Gift,
    Other: Wallet,
    Food: Utensils,
    Bills: Home,
    Health: HeartPulse,
    Others: Receipt
  };

  const categories = [
    "All",
    "Food & Dining",
    "Groceries",
    "Transportation",
    "Shopping",
    "Bills & Utilities",
    "Housing",
    "Healthcare",
    "Education",
    "Entertainment",
    "Personal Care",
    "Travel",
    "Gifts & Donations",
    "Other",
    "Food",
    "Bills",
    "Health",
    "Others"
  ];

  const filteredExpenses = transactions
    .filter((transaction) => {
      const name = (
        transaction.expense_name || transaction.category || ""
      ).toLowerCase();

      return name.includes(searchTerm.toLowerCase());
    })
    .filter((transaction) => {
      return (
        selectedCategory === "All" ||
        transaction.category === selectedCategory
      );
    })
    .filter((transaction) => {
      const date = transaction.date;

      return (
        (!startDate || date >= startDate) &&
        (!endDate || date <= endDate)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.date.localeCompare(b.date) || a.id - b.id;

        case "highest":
          return Number(b.amount) - Number(a.amount);

        case "lowest":
          return Number(a.amount) - Number(b.amount);

        default:
          return b.date.localeCompare(a.date) || b.id - a.id;
      }
    });

  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("All");
    setStartDate("");
    setEndDate("");
    setSortBy("newest");
  }

  function handleEditClick(transaction) {
    setEditingExpense(transaction);
    setEditExpenseName(
      transaction.expense_name || transaction.category
    );
    setEditAmount(String(transaction.amount));
    setEditCategory(transaction.category);
    setEditDate(transaction.date);
    setError("");
  }

  async function handleUpdate(event) {
    event.preventDefault();

    if (Number(editAmount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await updateExpense(editingExpense.id, {
        expense_name: editExpenseName.trim(),
        amount: Number(editAmount),
        category: editCategory,
        date: editDate
      });

      setEditingExpense(null);

      if (onExpenseDeleted) {
        await onExpenseDeleted();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteExpense(id);

      if (onExpenseDeleted) {
        await onExpenseDeleted();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="transactions-card">

      <div className="section-heading">
        <div>
          <h3>Recent Transactions</h3>
          <p>Search and manage your expenses</p>
        </div>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      <div className="transaction-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search expense name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="transaction-filters">

        <div className="filter-group">
          <label>
            <Filter size={15} /> Category
          </label>

          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(e.target.value)
            }
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>From Date</label>

          <input
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>To Date</label>

          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>
            <ArrowUpDown size={15} /> Sort By
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

      </div>

      <button
        type="button"
        className="clear-filters-btn"
        onClick={clearFilters}
      >
        Clear Filters
      </button>

      <p className="transaction-count">
        Showing {filteredExpenses.length} of {transactions.length} transactions
      </p>

      <div className="transaction-list">

        {filteredExpenses.length === 0 ? (
          <p className="empty-transactions">
            No matching expenses found.
          </p>
        ) : (
          filteredExpenses.map((transaction) => {

            const Icon =
              icons[transaction.category] || Receipt;

            return (
              <div
                className="transaction-item"
                key={transaction.id}
              >

                <div className="transaction-icon">
                  <Icon size={19} />
                </div>

                <div className="transaction-details">
                  <h4>
                    {transaction.expense_name ||
                      transaction.category}
                  </h4>

                  <p>
                    {transaction.category} • {formatDate(transaction.date)}
                  </p>
                </div>

                <strong>
                  -{formatCurrency(transaction.amount)}
                </strong>

                <button
                  className="edit-btn"
                  onClick={() => handleEditClick(transaction)}
                  title="Edit expense"
                  disabled={loading}
                >
                  <Pencil size={17} />
                </button>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(transaction.id)}
                  disabled={
                    deletingId === transaction.id || loading
                  }
                  title="Delete expense"
                >
                  <Trash2 size={17} />
                </button>

              </div>
            );
          })
        )}

      </div>

      {editingExpense && (
        <form
          className="edit-expense-form"
          onSubmit={handleUpdate}
        >

          <h3>Edit Expense</h3>

          <label>Expense Name</label>

          <input
            type="text"
            value={editExpenseName}
            onChange={(e) =>
              setEditExpenseName(e.target.value)
            }
            maxLength={100}
            required
          />

          <label>Amount</label>

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={editAmount}
            onChange={(e) =>
              setEditAmount(e.target.value)
            }
            required
          />

          <label>Category</label>

          <select
            value={editCategory}
            onChange={(e) =>
              setEditCategory(e.target.value)
            }
            required
          >
            {categories
              .filter((category) => category !== "All")
              .map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
          </select>

          <label>Date</label>

          <input
            type="date"
            value={editDate}
            onChange={(e) =>
              setEditDate(e.target.value)
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setError("");
            }}
            disabled={loading}
          >
            Cancel
          </button>

        </form>
      )}

    </div>
  );
}

export default RecentTransactions;
