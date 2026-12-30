
import { usePreferences } from "./context/PreferencesContext";
import { useEffect, useState } from "react";
import Analytics from "./components/Analytics";
import IncomeChart from "./components/IncomeChart";
import AddExpense from "./components/AddExpense";
import AddIncome from "./components/AddIncome";
import IncomeTransactions from "./components/IncomeTransactions";
import AddBudget from "./components/AddBudget";
import BudgetOverview from "./components/BudgetOverview";
import SettingsPage from "./components/Settings";
import {
  getExpenses,
  getMonthlyTotal,
} from "./services/expenseService";

import { getIncome } from "./services/incomeService";
import Account from "./components/Account";
import Sidebar from "./components/Sidebar";
import SummaryCard from "./components/SummaryCard";
import ExpenseChart from "./components/ExpenseChart";
import RecentTransactions from "./components/RecentTransactions";
import HelpSupport from "./components/HelpSupport";
import "./App.css";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";


import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import {
  getCurrentUser,
  logoutUser,
} from "./services/authService";


// Get current month in YYYY-MM format
function getCurrentMonth() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

// function App() {
  function Dashboard({ user, onLogout }) {
  const { formatCurrency } = usePreferences();

  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);

  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetRefreshKey, setBudgetRefreshKey] = useState(0);

  const [incomeRefreshKey, setIncomeRefreshKey] = useState(0);

  // const [profile, setProfile] = useState(() => {
  //   const defaultProfile = {
  //     name: "Lavanya",
  //     email: "",
  //     phone: "",
  //     occupation: "Personal Account",
  //   };

  //   try {
  //     const saved = JSON.parse(
  //       localStorage.getItem("expenseWiseProfile")
  //     );

  //     if (!saved) return defaultProfile;

  //     return {
  //       ...defaultProfile,
  //       ...saved,
  //       occupation:
  //         saved.occupation || saved.accountType || "Personal Account",
  //     };
  //   } catch {
  //     return defaultProfile;
  //   }
  // });



  // Active sidebar section

  async function handleIncomeAdded() {
    await fetchDashboardData();

    setIncomeRefreshKey((prev) => prev + 1);
  }
  const [profile, setProfile] = useState(() => {
    const defaultProfile = {
      name: user?.name || "",
      email: user?.email || "",
      phone: "",
      occupation: "Personal Account",
    };

    try {
      const saved = JSON.parse(
        localStorage.getItem("expenseWiseProfile")
      );

      if (!saved) return defaultProfile;

      return {
        ...defaultProfile,
        ...saved,
        name: user?.name || saved.name || "",
        email: user?.email || saved.email || "",
        occupation:
          saved.occupation || saved.accountType || "Personal Account",
      };
    } catch {
      return defaultProfile;
    }
  });

  const [activeSection, setActiveSection] = useState("dashboard");


  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

function handleNavigation(section) {
  setActiveSection(section);
  setIsSidebarOpen(false);
}

  // Fetch expenses and income
  async function fetchDashboardData(month = selectedMonth) {
    try {
      const [expenseData, totalData, incomeData] = await Promise.all([
        getExpenses(),
        getMonthlyTotal(month),
        getIncome(),
      ]);

      setExpenses(expenseData);
      setMonthlyTotal(Number(totalData.total));
      setIncome(incomeData);

      const incomeTotal = incomeData
        .filter((item) => item.date.startsWith(month))
        .reduce((total, item) => total + Number(item.amount), 0);

      setMonthlyIncome(incomeTotal);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  }

  // Fetch whenever selected month changes
  useEffect(() => {
    fetchDashboardData(selectedMonth);
  }, [selectedMonth]);

  // Filter data for selected month
  const filteredExpenses = expenses.filter((expense) =>
    expense.date.startsWith(selectedMonth)
  );

  const filteredIncome = income.filter((item) =>
    item.date.startsWith(selectedMonth)
  );

  // Calculate balance and savings
  const totalBalance = monthlyIncome - monthlyTotal;
  const savings = monthlyIncome - monthlyTotal;

//   // Format currency
//   function formatCurrency(amount) {
//   return `₹${Number(amount).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//   })}`;
// }

  // Selected month label
  const monthLabel = new Date(
    `${selectedMonth}-01T00:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-layout">
      {/* Sidebar */}
      {/* <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        profile={profile}
      /> */}
<Sidebar
  activeSection={activeSection}
  onNavigate={handleNavigation}
  profile={profile}
  isOpen={isSidebarOpen}
/>

{isSidebarOpen && (
  <button
    type="button"
    className="sidebar-overlay"
    aria-label="Close navigation menu"
    onClick={() => setIsSidebarOpen(false)}
  />
)}
      <main className="main-content">

      <button
  type="button"
  className="mobile-menu-button"
  aria-label="Open navigation menu"
  aria-expanded={isSidebarOpen}
  onClick={() => setIsSidebarOpen(true)}
>
  ☰
</button>
      <div className="auth-session-bar">
  <span>Welcome, {user?.name}</span>

  <button onClick={onLogout}>
    Logout
  </button>
</div>
        {/* DASHBOARD SECTION */}
        {activeSection === "dashboard" && (
          <>
            <div className="dashboard-header">
              <div>
                <h1>Dashboard</h1>
                <p>Here's your financial overview.</p>
              </div>

              <div className="month-selector">
                <label htmlFor="month-filter">Select Month</label>

                <input
                  id="month-filter"
                  type="month"
                  value={selectedMonth}
                  onChange={(event) =>
                    setSelectedMonth(event.target.value)
                  }
                />
              </div>
            </div>

            <AddExpense onExpenseAdded={fetchDashboardData} />

            <AddIncome onIncomeAdded={fetchDashboardData} />

            <div className="budget-section">
              <AddBudget
                selectedMonth={selectedMonth}
                onBudgetAdded={() => {
                  setBudgetRefreshKey((prev) => prev + 1);
                }}
                editingBudget={editingBudget}
                onCancelEdit={() => setEditingBudget(null)}
              />

              <BudgetOverview
                selectedMonth={selectedMonth}
                refreshKey={budgetRefreshKey}
                onBudgetUpdated={setEditingBudget}
              />
            </div>

            <div className="summary-grid">
              <SummaryCard
                title="Total Balance"
                amount={formatCurrency(totalBalance)}
                description={`Remaining amount in ${monthLabel}`}
              />

              <SummaryCard
                title="Total Income"
                amount={formatCurrency(monthlyIncome)}
                description={monthLabel}
              />

              <SummaryCard
                title="Total Expenses"
                amount={formatCurrency(monthlyTotal)}
                description={monthLabel}
              />

              <SummaryCard
                title="Savings"
                amount={formatCurrency(savings)}
                description={monthLabel}
              />
            </div>

            <div className="dashboard-bottom">
              <ExpenseChart expenses={filteredExpenses} />
              <IncomeChart income={filteredIncome} />

              <RecentTransactions
                transactions={filteredExpenses}
                onExpenseDeleted={fetchDashboardData}
              />
            </div>

            <IncomeTransactions
              onIncomeChanged={fetchDashboardData}
            />
          </>
        )}

        {/* TRANSACTIONS SECTION */}
        {activeSection === "transactions" && (
          <>
            <div className="dashboard-header">
              <div>
                <h1>Transactions</h1>
                <p>Manage your income and expenses.</p>
              </div>

              <div className="month-selector">
                <label htmlFor="transaction-month">Select Month</label>

                <input
                  id="transaction-month"
                  type="month"
                  value={selectedMonth}
                  onChange={(event) =>
                    setSelectedMonth(event.target.value)
                  }
                />
              </div>
            </div>

            <AddExpense onExpenseAdded={fetchDashboardData} />

            {/* <AddIncome onIncomeAdded={fetchDashboardData} /> */}
            <AddIncome onIncomeAdded={handleIncomeAdded} />

            {/* <IncomeTransactions
              onIncomeChanged={fetchDashboardData}
            /> */}

<IncomeTransactions
  refreshKey={incomeRefreshKey}
  onIncomeChanged={handleIncomeAdded}
/>

            <RecentTransactions
              transactions={filteredExpenses}
              onExpenseDeleted={fetchDashboardData}
            />
          </>
        )}

        {/* BUDGETS SECTION */}
        {activeSection === "budgets" && (
          <>
            <div className="dashboard-header">
              <div>
                <h1>Budget Management</h1>
                <p>Plan and monitor your monthly spending.</p>
              </div>

              <div className="month-selector">
                <label htmlFor="budget-month">Select Month</label>

                <input
                  id="budget-month"
                  type="month"
                  value={selectedMonth}
                  onChange={(event) =>
                    setSelectedMonth(event.target.value)
                  }
                />
              </div>
            </div>

            <div className="budget-section">
              <AddBudget
                selectedMonth={selectedMonth}
                onBudgetAdded={() => {
                  setBudgetRefreshKey((prev) => prev + 1);
                }}
                editingBudget={editingBudget}
                onCancelEdit={() => setEditingBudget(null)}
              />

              <BudgetOverview
                selectedMonth={selectedMonth}
                refreshKey={budgetRefreshKey}
                onBudgetUpdated={setEditingBudget}
              />
            </div>
          </>
        )}

        {/* ANALYTICS SECTION - NEXT FEATURE */}
        {activeSection === "analytics" && (
  <>
    <div className="month-selector" style={{ marginBottom: "20px" }}>
      <label htmlFor="analytics-month">Select Month</label>

      <input
        id="analytics-month"
        type="month"
        value={selectedMonth}
        onChange={(event) =>
          setSelectedMonth(event.target.value)
        }
      />
    </div>

    <Analytics
      expenses={expenses}
      income={income}
      selectedMonth={selectedMonth}
    />
  </>
)}
{/* HELP & SUPPORT SECTION */}
{activeSection === "help" && <HelpSupport />}

{/* SETTINGS PLACEHOLDER */}
{activeSection === "settings" && <SettingsPage />}
{activeSection === "account" && (
  <Account
    profile={profile}
    setProfile={setProfile}
  />
)}
      </main>
    </div>
  );
}



function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check whether a valid login session exists
  useEffect(() => {
    async function checkLogin() {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error("Authentication check failed:", error);
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    }

    checkLogin();
  }, []);

  // Called after successful login
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
  }

  // Logout the current user
  async function handleLogout() {
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  }

  if (checkingAuth) {
    return <p>Checking your login session...</p>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Register />
          )
        }
      />

      <Route
        path="/"
        element={
          user ? (
            <Dashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

<Route
  path="/forgot-password"
  element={
    user ? <Navigate to="/" replace /> : <ForgotPassword />
  }
/>

<Route
  path="/reset-password"
  element={<ResetPassword />}
/>
    </Routes>


  );
}

export default App;
