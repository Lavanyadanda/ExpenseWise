import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiRequest } from "./apiRequest";

import {
  getBudgets,
  saveBudget,
  deleteBudget,
} from "./budgetService";

vi.mock("./apiRequest", () => ({
  apiRequest: vi.fn(),
}));

describe("Budget Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches budgets for a selected month", async () => {
    apiRequest.mockResolvedValue([]);

    await getBudgets("2026-12");

    expect(apiRequest).toHaveBeenCalledWith(
      "/budgets?month=2026-12"
    );
  });

  it("saves a budget", async () => {
    const budget = {
      month: "2026-12",
      category: "Overall",
      amount: 20000,
    };

    apiRequest.mockResolvedValue({ success: true });

    await saveBudget(budget);

    expect(apiRequest).toHaveBeenCalledWith(
      "/budgets",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(budget),
      })
    );
  });

  it("deletes a budget", async () => {
    apiRequest.mockResolvedValue(null);

    await deleteBudget(1);

    expect(apiRequest).toHaveBeenCalledWith(
      "/budgets/1",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });
});
