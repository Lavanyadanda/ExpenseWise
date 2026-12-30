import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { usePreferences } from "../context/PreferencesContext";
import "../App.css";

const COLORS = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

function getCategoryData(items) {
  const categories = {};

  items.forEach((item) => {
    const category = item.category || "Other";
    categories[category] =
      (categories[category] || 0) + Number(item.amount || 0);
  });

  return Object.entries(categories).map(([name, value]) => ({
    name,
    value,
  }));
}

function Analytics({ expenses = [], income = [], selectedMonth }) {
  const { formatCurrency, formatDate } = usePreferences();

  // Filter transactions for selected month
  const monthlyExpenses = expenses.filter(
    (item) => item.date?.startsWith(selectedMonth)
  );

  const monthlyIncome = income.filter(
    (item) => item.date?.startsWith(selectedMonth)
  );

  // Calculate totals
  const totalExpenses = monthlyExpenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const totalIncome = monthlyIncome.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const savings = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? ((savings / totalIncome) * 100).toFixed(1)
      : "0.0";

  // Category-wise data
  const expenseCategoryData = getCategoryData(monthlyExpenses);
  const incomeCategoryData = getCategoryData(monthlyIncome);

  // Highest spending category
  const highestCategory =
    expenseCategoryData.length > 0
      ? [...expenseCategoryData].sort((a, b) => b.value - a.value)[0]
      : null;

  // Monthly income and expense trend for six months
  const [year, month] = selectedMonth.split("-").map(Number);

  const monthlyTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 1 - (5 - index), 1);

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const monthIncome = income
      .filter((item) => item.date?.startsWith(monthKey))
      .reduce((total, item) => total + Number(item.amount || 0), 0);

    const monthExpenses = expenses
      .filter((item) => item.date?.startsWith(monthKey))
      .reduce((total, item) => total + Number(item.amount || 0), 0);

    return {
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      Income: monthIncome,
      Expenses: monthExpenses,
    };
  });

  // Format the selected month for display
  const selectedMonthDate = `${selectedMonth}-01`;

  return (
    <div className="analytics-page">
      {/* Heading */}
      <div className="analytics-heading">
        <div>
          <h1>Financial Analytics</h1>
          <p>
            Understand your income, expenses and savings.
          </p>
          <span>
            Selected month: {formatDate(selectedMonthDate)}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="analytics-summary-grid">
        <div className="analytics-summary-card">
          <p>Total Income</p>
          <h2>{formatCurrency(totalIncome)}</h2>
          <span>Income for selected month</span>
        </div>

        <div className="analytics-summary-card">
          <p>Total Expenses</p>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <span>Expenses for selected month</span>
        </div>

        <div className="analytics-summary-card">
          <p>Net Savings</p>
          <h2 className={savings >= 0 ? "positive-value" : "negative-value"}>
            {formatCurrency(savings)}
          </h2>
          <span>Income minus expenses</span>
        </div>

        <div className="analytics-summary-card">
          <p>Savings Rate</p>
          <h2>{savingsRate}%</h2>
          <span>Percentage of income saved</span>
        </div>
      </div>

      {/* Monthly Comparison */}
      <div className="analytics-card">
        <h3>Income vs Expenses</h3>
        <p className="analytics-description">
          Financial comparison over the last six months.
        </p>

        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="Income" fill="#16a34a" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Expenses" fill="#ef4444" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Charts */}
      <div className="analytics-chart-grid">
        {/* Expense Breakdown */}
        <div className="analytics-card">
          <h3>Expense Breakdown</h3>
          <p className="analytics-description">
            Where your money is going.
          </p>

          {expenseCategoryData.length > 0 ? (
            <>
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {expenseCategoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="analytics-category-list">
                {expenseCategoryData.map((item, index) => (
                  <div className="analytics-category-item" key={item.name}>
                    <span>
                      <i
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.name}
                    </span>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="analytics-empty">
              No expense data available for this month.
            </p>
          )}
        </div>

        {/* Income Breakdown */}
        <div className="analytics-card">
          <h3>Income Breakdown</h3>
          <p className="analytics-description">
            Sources of your income.
          </p>

          {incomeCategoryData.length > 0 ? (
            <>
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeCategoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {incomeCategoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="analytics-category-list">
                {incomeCategoryData.map((item, index) => (
                  <div className="analytics-category-item" key={item.name}>
                    <span>
                      <i
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.name}
                    </span>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="analytics-empty">
              No income data available for this month.
            </p>
          )}
        </div>
      </div>

      {/* Financial Insights */}
      <div className="analytics-card analytics-insights">
        <h3>Financial Insights</h3>

        <div className="analytics-insight-item">
          <strong>Highest Spending Category</strong>
          <p>
            {highestCategory
              ? `${highestCategory.name} - ${formatCurrency(
                  highestCategory.value
                )}`
              : "No spending data available."}
          </p>
        </div>

        <div className="analytics-insight-item">
          <strong>Savings Performance</strong>
          <p>
            {totalIncome === 0
              ? "Add income transactions to calculate your savings rate."
              : savings >= 0
              ? `You saved ${formatCurrency(savings)} this month.`
              : `Your expenses exceed your income by ${formatCurrency(
                  Math.abs(savings)
                )}.`}
          </p>
        </div>

        <div className="analytics-insight-item">
          <strong>Spending Status</strong>
          <p>
            {totalExpenses === 0
              ? "No expenses recorded for this month."
              : totalIncome > 0 && totalExpenses > totalIncome
              ? "Your spending is higher than your income."
              : "Your expense data is ready to review."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
