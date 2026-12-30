import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
  } from "recharts";

  // Fixed colors for each category
  const CATEGORY_COLORS = {
    "Food & Dining": "#4F46E5",
    "Groceries": "#10B981",
    "Transportation": "#F59E0B",
    "Shopping": "#EC4899",
    "Bills & Utilities": "#8B5CF6",
    "Housing": "#06B6D4",
    "Healthcare": "#EF4444",
    "Education": "#84CC16",
    "Entertainment": "#F97316",
    "Personal Care": "#A855F7",
    "Travel": "#14B8A6",
    "Gifts & Donations": "#D946EF",
    "Other": "#64748B",

    // Old categories
    "Food": "#4F46E5",
    "Bills": "#8B5CF6",
    "Health": "#EF4444",
    "Others": "#64748B"
  };

  const FALLBACK_COLORS = [
    "#4F46E5",
    "#10B981",
    "#F59E0B",
    "#EC4899",
    "#8B5CF6",
    "#06B6D4"
  ];

  function ExpenseChart({ expenses = [] }) {

    // Step 1: Group expenses by category
    const categoryTotals = expenses.reduce((result, expense) => {

      const category = expense.category;
      const amount = Number(expense.amount) || 0;

      result[category] = (result[category] || 0) + amount;

      return result;

    }, {});

    // Step 2: Convert data into Recharts format
    const expenseData = Object.entries(categoryTotals).map(
      ([name, value]) => ({
        name,
        value
      })
    );

    // Step 3: Calculate total expenses
    const totalExpenses = expenseData.reduce(
      (total, item) => total + item.value,
      0
    );

    // Step 4: Get category color
    function getCategoryColor(category, index) {
      return (
        CATEGORY_COLORS[category] ||
        FALLBACK_COLORS[index % FALLBACK_COLORS.length]
      );
    }

    // Step 5: Format currency
    function formatCurrency(amount) {
      return `₹${Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
      })}`;
    }

    return (
      <div className="chart-card">

        {/* Chart heading */}
        <div className="section-heading">
          <div>
            <h3>Expense Analytics</h3>
            <p>Spending by category</p>
          </div>

          <span className="chart-period">
            All Recorded Expenses
          </span>
        </div>

        {expenseData.length === 0 ? (

          <p>No expenses available to display.</p>

        ) : (

          <>

            {/* Donut chart */}
            <div className="chart-container">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={expenseData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    innerRadius={65}
                    paddingAngle={3}
                  >

                    {expenseData.map((entry, index) => (

                      <Cell
                        key={entry.name}
                        fill={getCategoryColor(entry.name, index)}
                      />

                    ))}

                  </Pie>

                  {/* Tooltip */}
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  {/* Total in the centre */}
                  <text
                    x="50%"
                    y="47%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="currentColor"
                    fontSize="12"
                  >
                    Total Expenses
                  </text>

                  <text
                    x="50%"
                    y="55%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="currentColor"
                    fontSize="18"
                    fontWeight="bold"
                  >
                    {formatCurrency(totalExpenses)}
                  </text>

                </PieChart>

              </ResponsiveContainer>

            </div>

            {/* Category legend */}
            <div className="chart-legend">

              {expenseData.map((item, index) => {

                const percentage =
                  totalExpenses > 0
                    ? (item.value / totalExpenses) * 100
                    : 0;

                return (

                  <div className="legend-item" key={item.name}>

                    <span
                      className="legend-dot"
                      style={{
                        backgroundColor: getCategoryColor(
                          item.name,
                          index
                        )
                      }}
                    />

                    <span className="legend-name">
                      {item.name}
                    </span>

                    <strong>
                      {formatCurrency(item.value)}
                    </strong>

                    <span className="legend-percentage">
                      {percentage.toFixed(1)}%
                    </span>

                  </div>

                );

              })}

            </div>

          </>

        )}

      </div>
    );
  }

  export default ExpenseChart;
