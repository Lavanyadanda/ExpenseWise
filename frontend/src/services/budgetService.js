


import { apiRequest } from "./apiRequest";

export function getBudgets(month) {
  return apiRequest(`/budgets?month=${month}`);
}

export function saveBudget(budgetData) {
  return apiRequest("/budgets", {
    method: "POST",
    body: JSON.stringify(budgetData),
  });
}

export function deleteBudget(id) {
  return apiRequest(`/budgets/${id}`, {
    method: "DELETE",
  });
}
