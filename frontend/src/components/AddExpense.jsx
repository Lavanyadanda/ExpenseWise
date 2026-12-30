

// import { useState } from "react";
// import { addExpense } from "../services/expenseService";

// function AddExpense({ onExpenseAdded }) {

//   // Form state
//   const [expenseName, setExpenseName] = useState("");
//   const [amount, setAmount] = useState("");
//   const [category, setCategory] = useState("");
//   const [date, setDate] = useState(
//     new Date().toISOString().slice(0, 10)
//   );

//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");

//   async function handleSubmit(event) {
//     event.preventDefault();

//     setLoading(true);
//     setMessage("");

//     try {
//       // Prepare expense data
//       const newExpense = {
//         expense_name: expenseName,
//         amount: Number(amount),
//         category: category,
//         date: date
//       };

//       // Send data to Flask backend
//       await addExpense(newExpense);

//       // Clear form after successful submission
//       setExpenseName("");
//       setAmount("");
//       setCategory("");
//       setDate(new Date().toISOString().slice(0, 10));

//       setMessage("Expense added successfully!");

//       // Refresh dashboard
//       await onExpenseAdded();

//     } catch (error) {
//       setMessage(error.message);

//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-expense-card">

//       <h3>Add New Expense</h3>

//       <form onSubmit={handleSubmit}>

//         {/* Expense Name */}
//         <div className="form-group">
//           <label>Expense Name</label>

//           <input
//             type="text"
//             placeholder="e.g. Petrol, Milk, Netflix"
//             value={expenseName}
//             onChange={(event) =>
//               setExpenseName(event.target.value)
//             }
//             maxLength={100}
//             required
//           />
//         </div>

//         {/* Amount */}
//         <div className="form-group">
//           <label>Amount (₹)</label>

//           <input
//             type="number"
//             placeholder="Enter amount"
//             value={amount}
//             onChange={(event) =>
//               setAmount(event.target.value)
//             }
//             min="0.01"
//             step="0.01"
//             required
//           />
//         </div>

//         {/* Category */}
//         <div className="form-group">
//           <label>Category</label>

//           <select
//             value={category}
//             onChange={(event) =>
//               setCategory(event.target.value)
//             }
//             required
//           >
//             <option value="">Select category</option>
//             <option value="Food & Dining">Food & Dining</option>
//             <option value="Groceries">Groceries</option>
//             <option value="Transportation">Transportation</option>
//             <option value="Shopping">Shopping</option>
//             <option value="Bills & Utilities">Bills & Utilities</option>
//             <option value="Housing">Housing</option>
//             <option value="Healthcare">Healthcare</option>
//             <option value="Education">Education</option>
//             <option value="Entertainment">Entertainment</option>
//             <option value="Personal Care">Personal Care</option>
//             <option value="Travel">Travel</option>
//             <option value="Gifts & Donations">Gifts & Donations</option>
//             <option value="Other">Other</option>
//           </select>
//         </div>

//         {/* Date */}
//         <div className="form-group">
//           <label>Date</label>

//           <input
//             type="date"
//             value={date}
//             onChange={(event) =>
//               setDate(event.target.value)
//             }
//             required
//           />
//         </div>

//         <button type="submit" disabled={loading}>
//           {loading ? "Adding..." : "Add Expense"}
//         </button>

//         {message && (
//           <p className="form-message">{message}</p>
//         )}

//       </form>
//     </div>
//   );
// }

// export default AddExpense;





// import { useState } from "react";
// import { addExpense } from "../services/expenseService";
// import { useNotifications } from "../context/NotificationContext";

// function AddExpense({ onExpenseAdded }) {
//   const { addNotification } = useNotifications();

//   const [expenseName, setExpenseName] = useState("");
//   const [amount, setAmount] = useState("");
//   const [category, setCategory] = useState("");

//   const [date, setDate] = useState(
//     new Date().toISOString().slice(0, 10)
//   );

//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");

//   async function handleSubmit(event) {
//     event.preventDefault();

//     setLoading(true);
//     setMessage("");

//     try {
//       const newExpense = {
//         expense_name: expenseName,
//         amount: Number(amount),
//         category,
//         date,
//       };

//       // Save expense in the backend
//       await addExpense(newExpense);

//       // Create notification after successful save
//       addNotification({
//         title: "New Expense Added",
//         message: `${expenseName} - ₹${Number(amount).toLocaleString("en-IN")} added under ${category}.`,
//         type: "expense",
//       });

//       // Clear form
//       setExpenseName("");
//       setAmount("");
//       setCategory("");
//       setDate(new Date().toISOString().slice(0, 10));

//       setMessage("Expense added successfully!");

//       // Refresh dashboard
//       if (onExpenseAdded) {
//         await onExpenseAdded();
//       }
//     } catch (error) {
//       setMessage(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-expense-card">
//       <h3>Add New Expense</h3>

//       <form onSubmit={handleSubmit}>
//         <div className="form-group">
//           <label>Expense Name</label>
//           <input
//             type="text"
//             placeholder="e.g. Petrol, Milk, Netflix"
//             value={expenseName}
//             onChange={(event) =>
//               setExpenseName(event.target.value)
//             }
//             maxLength={100}
//             required
//           />
//         </div>

//         <div className="form-group">
//           <label>Amount (₹)</label>
//           <input
//             type="number"
//             placeholder="Enter amount"
//             value={amount}
//             onChange={(event) =>
//               setAmount(event.target.value)
//             }
//             min="0.01"
//             step="0.01"
//             required
//           />
//         </div>

//         <div className="form-group">
//           <label>Category</label>
//           <select
//             value={category}
//             onChange={(event) =>
//               setCategory(event.target.value)
//             }
//             required
//           >
//             <option value="">Select category</option>
//             <option value="Food & Dining">Food & Dining</option>
//             <option value="Groceries">Groceries</option>
//             <option value="Transportation">Transportation</option>
//             <option value="Shopping">Shopping</option>
//             <option value="Bills & Utilities">Bills & Utilities</option>
//             <option value="Housing">Housing</option>
//             <option value="Healthcare">Healthcare</option>
//             <option value="Education">Education</option>
//             <option value="Entertainment">Entertainment</option>
//             <option value="Personal Care">Personal Care</option>
//             <option value="Travel">Travel</option>
//             <option value="Gifts & Donations">Gifts & Donations</option>
//             <option value="Other">Other</option>
//           </select>
//         </div>

//         <div className="form-group">
//           <label>Date</label>
//           <input
//             type="date"
//             value={date}
//             onChange={(event) =>
//               setDate(event.target.value)
//             }
//             required
//           />
//         </div>

//         <button type="submit" disabled={loading}>
//           {loading ? "Adding..." : "Add Expense"}
//         </button>

//         {message && (
//           <p className="form-message">{message}</p>
//         )}
//       </form>
//     </div>
//   );
// }

// export default AddExpense;






import { useState } from "react";
import { addExpense } from "../services/expenseService";
import { useNotifications } from "../context/NotificationContext";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AddExpense({ onExpenseAdded }) {
  const { addNotification } = useNotifications();

  const [expenseName, setExpenseName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(getTodayDate());

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const trimmedName = expenseName.trim();
    const numericAmount = Number(amount);

    // Validate expense name
    if (!trimmedName) {
      setMessage("Please enter an expense name.");
      setMessageType("error");
      return;
    }

    if (trimmedName.length > 100) {
      setMessage("Expense name cannot exceed 100 characters.");
      setMessageType("error");
      return;
    }

    // Validate amount
    if (!amount.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage("Please enter a valid amount greater than zero.");
      setMessageType("error");
      return;
    }

    // Validate category
    if (!category) {
      setMessage("Please select an expense category.");
      setMessageType("error");
      return;
    }

    // Validate date
    const parsedDate = new Date(`${date}T00:00:00`);

    if (
      !date ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toLocaleDateString("en-CA") !== date
    ) {
      setMessage("Please select a valid date.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const newExpense = {
        expense_name: trimmedName,
        amount: numericAmount,
        category,
        date,
      };

      await addExpense(newExpense);

      addNotification({
        title: "New Expense Added",
        message: `${trimmedName} - ₹${numericAmount.toLocaleString("en-IN")} added under ${category}.`,
        type: "expense",
      });

      setExpenseName("");
      setAmount("");
      setCategory("");
      setDate(getTodayDate());

      setMessage("Expense added successfully!");
      setMessageType("success");

      if (onExpenseAdded) {
        await onExpenseAdded();
      }
    } catch (error) {
      setMessage(error.message || "Unable to add expense. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-expense-card">
      <h3>Add New Expense</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="expense-name">Expense Name</label>
          <input
            id="expense-name"
            type="text"
            placeholder="e.g. Petrol, Milk, Netflix"
            value={expenseName}
            onChange={(event) => setExpenseName(event.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="expense-amount">Amount (₹)</label>
          <input
            id="expense-amount"
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            min="0.01"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          >
            <option value="">Select category</option>
            <option value="Food & Dining">Food & Dining</option>
            <option value="Groceries">Groceries</option>
            <option value="Transportation">Transportation</option>
            <option value="Shopping">Shopping</option>
            <option value="Bills & Utilities">Bills & Utilities</option>
            <option value="Housing">Housing</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Education">Education</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Personal Care">Personal Care</option>
            <option value="Travel">Travel</option>
            <option value="Gifts & Donations">Gifts & Donations</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Expense"}
        </button>

        {message && (
          <p
            className={`form-message ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

export default AddExpense;
