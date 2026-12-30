
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
  } from "recharts";

  // Fixed colors for income categories
  const CATEGORY_COLORS = {
    "Salary": "#4F46E5",
    "Freelancing": "#10B981",
    "Business": "#F59E0B",
    "Investments": "#EC4899",
    "Rental Income": "#8B5CF6",
    "Gifts": "#06B6D4",
    "Other": "#64748B"
  };

  const FALLBACK_COLORS = [
    "#4F46E5",
    "#10B981",
    "#F59E0B",
    "#EC4899",
    "#8B5CF6",
    "#06B6D4"
  ];

  function IncomeChart({ income = [] }) {

    // Step 1: Group income by category
    const categoryTotals = income.reduce((result, item) => {
      const category = item.category;
      const amount = Number(item.amount) || 0;

      result[category] = (result[category] || 0) + amount;

      return result;
    }, {});

    // Step 2: Convert data into Recharts format
    const incomeData = Object.entries(categoryTotals).map(
      ([name, value]) => ({
        name,
        value
      })
    );

    // Step 3: Calculate total income
    const totalIncome = incomeData.reduce(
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

        <div className="section-heading">
          <div>
            <h3>Income Analytics</h3>
            <p>Earnings by category</p>
          </div>

          <span className="chart-period">
            All Recorded Income
          </span>
        </div>

        {incomeData.length === 0 ? (

          <p>No income available to display.</p>

        ) : (

          <>

            {/* Donut chart */}
            <div className="chart-container">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={incomeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={105}
                    innerRadius={65}
                    paddingAngle={3}
                  >

                    {incomeData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={getCategoryColor(entry.name, index)}
                      />
                    ))}

                  </Pie>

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
                    Total Income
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
                    {formatCurrency(totalIncome)}
                  </text>

                </PieChart>

              </ResponsiveContainer>

            </div>

            {/* Category legend */}
            <div className="chart-legend">

              {incomeData.map((item, index) => {

                const percentage =
                  totalIncome > 0
                    ? (item.value / totalIncome) * 100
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

  export default IncomeChart;
