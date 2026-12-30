import { apiRequest } from "./apiRequest";

export function getIncome() {
  return apiRequest("/income");
}

export function addIncome(incomeData) {
  return apiRequest("/income", {
    method: "POST",
    body: JSON.stringify(incomeData),
  });
}

export function updateIncome(id, incomeData) {
  return apiRequest(`/income/${id}`, {
    method: "PUT",
    body: JSON.stringify(incomeData),
  });
}

export function deleteIncome(id) {
  return apiRequest(`/income/${id}`, {
    method: "DELETE",
  });
}
