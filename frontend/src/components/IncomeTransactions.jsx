import { useEffect, useState } from "react";

import {
  getIncome,
  updateIncome,
  deleteIncome
} from "../services/incomeService";

import { usePreferences } from "../context/PreferencesContext";

const INCOME_CATEGORIES = [
  "Salary",
  "Freelancing",
  "Business",
  "Investments",
  "Rental Income",
  "Gifts",
  "Other"
];

function IncomeTransactions({ refreshKey = 0, onIncomeChanged }) {

  const { formatCurrency, formatDate } = usePreferences();

  const [incomeList, setIncomeList] = useState([]);
  const [editingIncome, setEditingIncome] = useState(null);

  // Edit form states
  const [incomeName, setIncomeName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Other states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch income records
  async function fetchIncome() {
    try {
      const data = await getIncome();
      setIncomeList(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchIncome();
  }, [refreshKey]);

  // Edit income
  function handleEdit(income) {
    setEditingIncome(income);
    setIncomeName(income.income_name);
    setAmount(String(income.amount));
    setCategory(income.category);
    setDate(income.date);
    setError("");
  }

  // Update income
  async function handleUpdate(event) {
    event.preventDefault();

    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setError("Amount must be greater than zero.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await updateIncome(editingIncome.id, {
        income_name: incomeName.trim(),
        amount: Number(amount),
        category,
        date
      });

      setEditingIncome(null);

      await fetchIncome();

      if (onIncomeChanged) {
        await onIncomeChanged();
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Delete income
  async function handleDelete(id) {

    const confirmed = window.confirm(
      "Are you sure you want to delete this income record?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      await deleteIncome(id);

      await fetchIncome();

      if (onIncomeChanged) {
        await onIncomeChanged();
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Clear all filters
  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("All");
    setStartDate("");
    setEndDate("");
    setSortBy("newest");
  }

  // Apply search, category and date filters
  const filteredIncome = incomeList
    .filter((income) => {

      const matchesSearch = (income.income_name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory.toLowerCase() === "all" ||
        (income.category || "").toLowerCase() ===
          selectedCategory.toLowerCase();

      const matchesStartDate =
        !startDate || income.date >= startDate;

      const matchesEndDate =
        !endDate || income.date <= endDate;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate
      );
    })

    // Sort income records
    .sort((a, b) => {

      switch (sortBy) {

        case "oldest":
          return (
            new Date(a.date) - new Date(b.date) ||
            Number(a.id) - Number(b.id)
          );

        case "highest":
          return Number(b.amount) - Number(a.amount);

        case "lowest":
          return Number(a.amount) - Number(b.amount);

        case "newest":
        default:
          return (
            new Date(b.date) - new Date(a.date) ||
            Number(b.id) - Number(a.id)
          );
      }
    });

  return (
    <div className="transactions-card">

      {/* Heading */}
      <div className="section-heading">
        <div>
          <h3>Income Transactions</h3>
          <p>Search and manage your income</p>
        </div>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Search and Filters */}
      <div className="transaction-filters">

        <input
          type="text"
          placeholder="Search income name..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        {/* Category filter */}
        <select
          value={selectedCategory}
          onChange={(event) =>
            setSelectedCategory(event.target.value)
          }
        >
          <option value="All">All Categories</option>

          {INCOME_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* From date */}
        <div>
          <label>From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </div>

        {/* To date */}
        <div>
          <label>To Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>

        {/* Sorting */}
        <div>
          <label>Sort By</label>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        {/* Clear filters */}
        <button
          type="button"
          className="clear-filters-btn"
          onClick={clearFilters}
        >
          Clear Filters
        </button>

      </div>

      {/* Record count */}
      <p className="transaction-count">
        Showing {filteredIncome.length} of {incomeList.length} income records
      </p>

      {/* Income list */}
      <div className="transaction-list">

        {incomeList.length === 0 ? (

          <p className="empty-transactions">
            No income records yet. Add your first income!
          </p>

        ) : filteredIncome.length === 0 ? (

          <p className="empty-transactions">
            No matching income records found.
          </p>

        ) : (

          filteredIncome.map((income) => (

            <div className="transaction-item" key={income.id}>

              <div className="transaction-icon">
                ₹
              </div>

              <div className="transaction-details">
                <h4>{income.income_name}</h4>
                <p>
                  {income.category} • {formatDate(income.date)}
                </p>
              </div>

              <strong style={{ color: "#16a34a" }}>
                +{formatCurrency(income.amount)}
              </strong>

              <button
                className="edit-btn"
                onClick={() => handleEdit(income)}
                disabled={loading}
                title="Edit income"
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => handleDelete(income.id)}
                disabled={loading}
                title="Delete income"
              >
                Delete
              </button>

            </div>

          ))

        )}

      </div>

      {/* Edit Income Form */}
      {editingIncome && (

        <form
          className="edit-expense-form"
          onSubmit={handleUpdate}
        >

          <h3>Edit Income</h3>

          <label>Income Name</label>

          <input
            type="text"
            value={incomeName}
            onChange={(event) => setIncomeName(event.target.value)}
            maxLength={100}
            required
          />

          <label>Amount</label>

          <input
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            min="0.01"
            step="0.01"
            required
          />

          <label>Category</label>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          >
            {INCOME_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label>Date</label>

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => setEditingIncome(null)}
            disabled={loading}
          >
            Cancel
          </button>

        </form>

      )}

    </div>
  );
}

export default IncomeTransactions;
