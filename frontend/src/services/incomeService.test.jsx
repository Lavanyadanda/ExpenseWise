import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiRequest } from "./apiRequest";

import {
  getIncome,
  addIncome,
  updateIncome,
  deleteIncome,
} from "./incomeService";

vi.mock("./apiRequest", () => ({
  apiRequest: vi.fn(),
}));

describe("Income Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches income records", async () => {
    apiRequest.mockResolvedValue([]);

    await getIncome();

    expect(apiRequest).toHaveBeenCalledWith("/income");
  });

  it("adds an income record", async () => {
    const income = {
      income_name: "Monthly Salary",
      amount: 50000,
      category: "Salary",
      date: "2026-12-01",
    };

    apiRequest.mockResolvedValue({ success: true });

    await addIncome(income);

    expect(apiRequest).toHaveBeenCalledWith(
      "/income",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(income),
      })
    );
  });

  it("updates an income record", async () => {
    const income = {
      income_name: "Updated Salary",
      amount: 60000,
    };

    apiRequest.mockResolvedValue({ success: true });

    await updateIncome(1, income);

    expect(apiRequest).toHaveBeenCalledWith(
      "/income/1",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(income),
      })
    );
  });

  it("deletes an income record", async () => {
    apiRequest.mockResolvedValue(null);

    await deleteIncome(1);

    expect(apiRequest).toHaveBeenCalledWith(
      "/income/1",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });
});
