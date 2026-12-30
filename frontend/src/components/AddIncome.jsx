
// import { useState } from "react";
// import { addIncome } from "../services/incomeService";

// function AddIncome({ onIncomeAdded }) {
//   const [incomeName, setIncomeName] = useState("");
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
//       const newIncome = {
//         income_name: incomeName,
//         amount: Number(amount),
//         category,
//         date
//       };

//       await addIncome(newIncome);

//       setIncomeName("");
//       setAmount("");
//       setCategory("");
//       setDate(new Date().toISOString().slice(0, 10));

//       setMessage("Income added successfully!");

//       if (onIncomeAdded) {
//         await onIncomeAdded();
//       }
//     } catch (error) {
//       setMessage(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-expense-card">
//       <h3>Add New Income</h3>

//       <form onSubmit={handleSubmit}>
//         <div className="form-group">
//           <label>Income Name</label>
//           <input
//             type="text"
//             placeholder="e.g. Monthly Salary"
//             value={incomeName}
//             onChange={(event) =>
//               setIncomeName(event.target.value)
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
//             <option value="Salary">Salary</option>
//             <option value="Freelancing">Freelancing</option>
//             <option value="Business">Business</option>
//             <option value="Investments">Investments</option>
//             <option value="Rental Income">Rental Income</option>
//             <option value="Gifts">Gifts</option>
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
//           {loading ? "Adding..." : "Add Income"}
//         </button>

//         {message && (
//           <p className="form-message">{message}</p>
//         )}
//       </form>
//     </div>
//   );
// }

// export default AddIncome;






// import { useState } from "react";
// import { addIncome } from "../services/incomeService";
// import { useNotifications } from "../context/NotificationContext";

// function AddIncome({ onIncomeAdded }) {
//   const { addNotification } = useNotifications();

//   const [incomeName, setIncomeName] = useState("");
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
//       const newIncome = {
//         income_name: incomeName,
//         amount: Number(amount),
//         category,
//         date,
//       };

//       // Save income in the backend
//       await addIncome(newIncome);

//       // Create notification after successful save
//       addNotification({
//         title: "New Income Added",
//         message: `${incomeName} - ₹${Number(amount).toLocaleString("en-IN")} added under ${category}.`,
//         type: "income",
//       });

//       // Clear form
//       setIncomeName("");
//       setAmount("");
//       setCategory("");
//       setDate(new Date().toISOString().slice(0, 10));

//       setMessage("Income added successfully!");

//       // Refresh dashboard
//       if (onIncomeAdded) {
//         await onIncomeAdded();
//       }
//     } catch (error) {
//       setMessage(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-expense-card">
//       <h3>Add New Income</h3>

//       <form onSubmit={handleSubmit}>
//         <div className="form-group">
//           <label>Income Name</label>
//           <input
//             type="text"
//             placeholder="e.g. Monthly Salary"
//             value={incomeName}
//             onChange={(event) =>
//               setIncomeName(event.target.value)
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
//             <option value="Salary">Salary</option>
//             <option value="Freelancing">Freelancing</option>
//             <option value="Business">Business</option>
//             <option value="Investments">Investments</option>
//             <option value="Rental Income">Rental Income</option>
//             <option value="Gifts">Gifts</option>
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
//           {loading ? "Adding..." : "Add Income"}
//         </button>

//         {message && (
//           <p className="form-message">{message}</p>
//         )}
//       </form>
//     </div>
//   );
// }

// export default AddIncome;




import { useState } from "react";
import { addIncome } from "../services/incomeService";
import { useNotifications } from "../context/NotificationContext";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function AddIncome({ onIncomeAdded }) {
  const { addNotification } = useNotifications();

  const [incomeName, setIncomeName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(getTodayDate());

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const trimmedName = incomeName.trim();
    const numericAmount = Number(amount);

    if (!trimmedName) {
      setMessage("Please enter an income name.");
      setMessageType("error");
      return;
    }

    if (trimmedName.length > 100) {
      setMessage("Income name cannot exceed 100 characters.");
      setMessageType("error");
      return;
    }

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setMessage("Please enter an amount greater than zero.");
      setMessageType("error");
      return;
    }

    if (!category) {
      setMessage("Please select an income category.");
      setMessageType("error");
      return;
    }

    if (!isValidDate(date)) {
      setMessage("Please select a valid date.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await addIncome({
        income_name: trimmedName,
        amount: numericAmount,
        category,
        date,
      });

      addNotification({
        title: "New Income Added",
        message: `${trimmedName} - ₹${numericAmount.toLocaleString("en-IN")} added under ${category}.`,
        type: "income",
      });

      setIncomeName("");
      setAmount("");
      setCategory("");
      setDate(getTodayDate());

      if (onIncomeAdded) {
        await onIncomeAdded();
      }

      setMessage("Income added successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.message || "Unable to add income. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-expense-card">
      <h3>Add New Income</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="income-name">Income Name</label>
          <input
            id="income-name"
            type="text"
            placeholder="e.g. Monthly Salary"
            value={incomeName}
            onChange={(e) => setIncomeName(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="income-amount">Amount (₹)</label>
          <input
            id="income-amount"
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="income-category">Category</label>
          <select
            id="income-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select category</option>
            <option value="Salary">Salary</option>
            <option value="Freelancing">Freelancing</option>
            <option value="Business">Business</option>
            <option value="Investments">Investments</option>
            <option value="Rental Income">Rental Income</option>
            <option value="Gifts">Gifts</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="income-date">Date</label>
          <input
            id="income-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Income"}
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

export default AddIncome;
