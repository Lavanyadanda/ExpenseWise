import { useEffect, useState } from "react";
import {
  getBudgets,
  deleteBudget,
} from "../services/budgetService";

function BudgetOverview({ selectedMonth, refreshKey = 0, onBudgetUpdated }) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBudgets() {
    try {
      setLoading(true);
      setError("");

      const data = await getBudgets(selectedMonth);
      setBudgets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBudgets();
  }, [selectedMonth, refreshKey]);

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    try {
      await deleteBudget(id);
      loadBudgets();
    } catch (err) {
      setError(err.message);
    }
  }

  // Determine budget status
  function getBudgetStatus(percentage) {
    if (percentage >= 100) {
      return {
        status: "Exceeded",
        message: "Budget exceeded! Try reducing your spending.",
        className: "status-exceeded",
      };
    }

    if (percentage >= 80) {
      return {
        status: "Warning",
        message: "Warning! You're approaching your budget limit.",
        className: "status-warning",
      };
    }

    return {
      status: "Good",
      message: "You're doing well! Your spending is within budget.",
      className: "status-good",
    };
  }

  function handleEdit(budget) {
    if (onBudgetUpdated) {
      onBudgetUpdated(budget);
    }
  }

  if (loading) {
    return <p>Loading budgets...</p>;
  }

  return (
    <div className="budget-overview">
      <h3>Budget Overview</h3>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {budgets.length === 0 ? (
        <p>No budgets set for this month. Add your first budget!</p>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => {
            const percentage = Number(budget.percentage) || 0;
            const status = getBudgetStatus(percentage);

            return (
              <div className="budget-card" key={budget.id}>
                <div className="budget-header">
                  <h4>{budget.category}</h4>

                  <div className="budget-actions">
                    <button
                      className="edit-budget-btn"
                      onClick={() => handleEdit(budget)}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(budget.id)}
                      title="Delete budget"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p>
                  Budget: ₹
                  {Number(budget.budget).toLocaleString("en-IN")}
                </p>

                <p>
                  Spent: ₹
                  {Number(budget.spent).toLocaleString("en-IN")}
                </p>

                <p>
                  Remaining: ₹
                  {Number(budget.remaining).toLocaleString("en-IN")}
                </p>

                <div className="budget-progress">
                  <div
                    className={`budget-progress-fill ${status.className}`}
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                    }}
                  />
                </div>

                <p className="budget-percentage">
                  {percentage.toFixed(1)}% used
                </p>

                <div className={`budget-alert ${status.className}`}>
                  <strong>{status.status}</strong>
                  <p>{status.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BudgetOverview;
