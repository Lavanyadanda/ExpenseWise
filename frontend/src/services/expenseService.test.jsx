import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiRequest } from "./apiRequest";

import {
  getExpenses,
  getMonthlyTotal,
  addExpense,
  updateExpense,
  deleteExpense,
} from "./expenseService";

vi.mock("./apiRequest", () => ({
  apiRequest: vi.fn(),
}));

describe("Expense Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches all expenses", async () => {
    apiRequest.mockResolvedValue([]);

    await getExpenses();

    expect(apiRequest).toHaveBeenCalledWith("/expenses");
  });

  it("fetches the monthly expense total", async () => {
    apiRequest.mockResolvedValue({ total: 5000 });

    await getMonthlyTotal("2026-12");

    expect(apiRequest).toHaveBeenCalledWith(
      "/expenses/total?month=2026-12"
    );
  });

  it("adds an expense", async () => {
    const expense = {
      expense_name: "Lunch",
      amount: 250,
      category: "Food & Dining",
      date: "2026-12-30",
    };

    apiRequest.mockResolvedValue({ success: true });

    await addExpense(expense);

    expect(apiRequest).toHaveBeenCalledWith(
      "/expenses",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(expense),
      })
    );
  });

  it("updates an expense", async () => {
    const expense = {
      expense_name: "Dinner",
      amount: 400,
    };

    apiRequest.mockResolvedValue({ success: true });

    await updateExpense(1, expense);

    expect(apiRequest).toHaveBeenCalledWith(
      "/expenses/1",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(expense),
      })
    );
  });

  it("deletes an expense", async () => {
    apiRequest.mockResolvedValue(null);

    await deleteExpense(1);

    expect(apiRequest).toHaveBeenCalledWith(
      "/expenses/1",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });
});
