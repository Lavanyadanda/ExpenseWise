
// import { useState } from "react";
// import { saveBudget } from "../services/budgetService";

// function AddBudget({ selectedMonth, onBudgetAdded }) {
//   const [category, setCategory] = useState("Overall");
//   const [amount, setAmount] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const categories = [
//     "Overall",
//     "Food & Dining",
//     "Groceries",
//     "Transportation",
//     "Shopping",
//     "Bills & Utilities",
//     "Housing",
//     "Healthcare",
//     "Education",
//     "Entertainment",
//     "Personal Care",
//     "Travel",
//     "Gifts & Donations",
//     "Other",
//   ];

//   async function handleSubmit(e) {
//     e.preventDefault();

//     setMessage("");
//     setError("");

//     if (!amount || Number(amount) <= 0) {
//       setError("Please enter a valid budget amount");
//       return;
//     }

//     try {
//       setLoading(true);

//       await saveBudget({
//         month: selectedMonth,
//         category,
//         amount: Number(amount),
//       });

//       setMessage("Budget saved successfully!");
//       setAmount("");

//       if (onBudgetAdded) {
//         onBudgetAdded();
//       }
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-budget">
//       <h3>Set Monthly Budget</h3>

//       <form onSubmit={handleSubmit}>
//         <div>
//           <label>Category</label>

//           <select
//             value={category}
//             onChange={(e) => setCategory(e.target.value)}
//           >
//             {categories.map((item) => (
//               <option key={item} value={item}>
//                 {item}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <label>Budget Amount (₹)</label>

//           <input
//             type="number"
//             min="1"
//             step="0.01"
//             placeholder="Enter budget amount"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
//           />
//         </div>

//         <button type="submit" disabled={loading}>
//           {loading ? "Saving..." : "Save Budget"}
//         </button>
//       </form>

//       {message && <p style={{ color: "green" }}>{message}</p>}
//       {error && <p style={{ color: "red" }}>{error}</p>}
//     </div>
//   );
// }

// export default AddBudget;





// import { useEffect, useState } from "react";
// import { saveBudget } from "../services/budgetService";

// function AddBudget({
//   selectedMonth,
//   onBudgetAdded,
//   editingBudget,
//   onCancelEdit,
// }) {
//   const [category, setCategory] = useState("Overall");
//   const [amount, setAmount] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const categories = [
//     "Overall",
//     "Food & Dining",
//     "Groceries",
//     "Transportation",
//     "Shopping",
//     "Bills & Utilities",
//     "Housing",
//     "Healthcare",
//     "Education",
//     "Entertainment",
//     "Personal Care",
//     "Travel",
//     "Gifts & Donations",
//     "Other",
//   ];

//   // Fill the form when Edit is clicked
//   useEffect(() => {
//     if (editingBudget) {
//       setCategory(editingBudget.category);
//       setAmount(String(editingBudget.budget));
//       setMessage("");
//       setError("");
//     } else {
//       setCategory("Overall");
//       setAmount("");
//     }
//   }, [editingBudget]);

//   async function handleSubmit(e) {
//     e.preventDefault();

//     setMessage("");
//     setError("");

//     if (!amount || Number(amount) <= 0) {
//       setError("Please enter a valid budget amount");
//       return;
//     }

//     try {
//       setLoading(true);

//       await saveBudget({
//         month: selectedMonth,
//         category,
//         amount: Number(amount),
//       });

//       setMessage(
//         editingBudget
//           ? "Budget updated successfully!"
//           : "Budget saved successfully!"
//       );

//       setAmount("");

//       if (onBudgetAdded) {
//         onBudgetAdded();
//       }

//       if (editingBudget && onCancelEdit) {
//         onCancelEdit();
//       } else {
//         setCategory("Overall");
//       }
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="add-budget">
//       <h3>
//         {editingBudget ? "Edit Monthly Budget" : "Set Monthly Budget"}
//       </h3>

//       <form onSubmit={handleSubmit}>
//         <div>
//           <label>Category</label>

//           <select
//             value={category}
//             disabled={!!editingBudget}
//             onChange={(e) => setCategory(e.target.value)}
//           >
//             {categories.map((item) => (
//               <option key={item} value={item}>
//                 {item}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <label>Budget Amount (₹)</label>

//           <input
//             type="number"
//             min="1"
//             step="0.01"
//             placeholder="Enter budget amount"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
//           />
//         </div>

//         <button type="submit" disabled={loading}>
//           {loading
//             ? "Saving..."
//             : editingBudget
//             ? "Update Budget"
//             : "Save Budget"}
//         </button>

//         {editingBudget && (
//           <button
//             type="button"
//             className="cancel-budget-btn"
//             onClick={onCancelEdit}
//           >
//             Cancel Edit
//           </button>
//         )}
//       </form>

//       {message && <p style={{ color: "green" }}>{message}</p>}
//       {error && <p style={{ color: "red" }}>{error}</p>}
//     </div>
//   );
// }

// export default AddBudget;






import { useEffect, useState } from "react";
import { saveBudget } from "../services/budgetService";

function AddBudget({
  selectedMonth,
  onBudgetAdded,
  editingBudget,
  onCancelEdit,
}) {
  const [category, setCategory] = useState("Overall");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const categories = [
    "Overall",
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
  ];

  useEffect(() => {
    if (editingBudget) {
      setCategory(editingBudget.category);
      setAmount(String(editingBudget.budget));
      setMessage("");
      setError("");
    } else {
      setCategory("Overall");
      setAmount("");
      setMessage("");
      setError("");
    }
  }, [editingBudget]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setError("");

    const numericAmount = Number(amount);

    if (!selectedMonth || !/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) {
      setError("Please select a valid budget month.");
      return;
    }

    if (!category || !categories.includes(category)) {
      setError("Please select a valid budget category.");
      return;
    }

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError("Please enter a budget amount greater than zero.");
      return;
    }

    try {
      setLoading(true);

      await saveBudget({
        month: selectedMonth,
        category,
        amount: numericAmount,
      });

      setMessage(
        editingBudget
          ? "Budget updated successfully!"
          : "Budget saved successfully!"
      );

      setAmount("");

      if (onBudgetAdded) {
        await onBudgetAdded();
      }

      if (editingBudget && onCancelEdit) {
        onCancelEdit();
      } else {
        setCategory("Overall");
      }
    } catch (err) {
      setError(
        err.message || "Unable to save budget. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-budget">
      <h3>
        {editingBudget ? "Edit Monthly Budget" : "Set Monthly Budget"}
      </h3>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="budget-category">Category</label>

          <select
            id="budget-category"
            value={category}
            disabled={!!editingBudget || loading}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget-amount">Budget Amount (₹)</label>

          <input
            id="budget-amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter budget amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : editingBudget
            ? "Update Budget"
            : "Save Budget"}
        </button>

        {editingBudget && (
          <button
            type="button"
            className="cancel-budget-btn"
            onClick={onCancelEdit}
            disabled={loading}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {message && (
        <p className="form-message success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="form-message error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default AddBudget;
