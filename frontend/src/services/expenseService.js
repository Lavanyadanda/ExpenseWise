import { apiRequest } from "./apiRequest";

export function getExpenses() {
  return apiRequest("/expenses");
}

export function getMonthlyTotal(month) {
  return apiRequest(`/expenses/total?month=${month}`);
}

export function addExpense(expenseData) {
  return apiRequest("/expenses", {
    method: "POST",
    body: JSON.stringify(expenseData),
  });
}

export function updateExpense(id, expenseData) {
  return apiRequest(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(expenseData),
  });
}

export function deleteExpense(id) {
  return apiRequest(`/expenses/${id}`, {
    method: "DELETE",
  });
}
