
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BudgetOverview from "./BudgetOverview";
import { getBudgets, deleteBudget } from "../services/budgetService";

vi.mock("../services/budgetService", () => ({
  getBudgets: vi.fn(),
  deleteBudget: vi.fn(),
}));

const sampleBudgets = [
  {
    id: 1,
    category: "Food & Dining",
    budget: 5000,
    spent: 2000,
    remaining: 3000,
    percentage: 40,
  },
  {
    id: 2,
    category: "Shopping",
    budget: 3000,
    spent: 2700,
    remaining: 300,
    percentage: 90,
  },
  {
    id: 3,
    category: "Travel",
    budget: 2000,
    spent: 2200,
    remaining: -200,
    percentage: 110,
  },
];

describe("BudgetOverview Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("confirm", vi.fn(() => true));
  });

  it("displays loading initially", () => {
    getBudgets.mockReturnValue(new Promise(() => {}));

    render(<BudgetOverview selectedMonth="2026-12" />);

    expect(screen.getByText("Loading budgets...")).toBeInTheDocument();
  });

  it("displays budgets after loading", async () => {
    getBudgets.mockResolvedValue(sampleBudgets);

    render(<BudgetOverview selectedMonth="2026-12" />);

    expect(await screen.findByText("Food & Dining")).toBeInTheDocument();
    expect(screen.getByText("Shopping")).toBeInTheDocument();
    expect(screen.getByText("Travel")).toBeInTheDocument();
  });

  it("displays an empty message when no budgets exist", async () => {
    getBudgets.mockResolvedValue([]);

    render(<BudgetOverview selectedMonth="2026-12" />);

    expect(
      await screen.findByText(/no budgets set for this month/i)
    ).toBeInTheDocument();
  });

  it("displays the correct budget status", async () => {
    getBudgets.mockResolvedValue(sampleBudgets);

    render(<BudgetOverview selectedMonth="2026-12" />);

    expect(await screen.findByText("Good")).toBeInTheDocument();
    expect(screen.getByText("Warning")).toBeInTheDocument();
    expect(screen.getByText("Exceeded")).toBeInTheDocument();
  });

  it("calls the edit callback when Edit is clicked", async () => {
    const user = userEvent.setup();
    const onBudgetUpdated = vi.fn();

    getBudgets.mockResolvedValue(sampleBudgets);

    render(
      <BudgetOverview
        selectedMonth="2026-12"
        onBudgetUpdated={onBudgetUpdated}
      />
    );

    await screen.findByText("Food & Dining");

    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editButtons[0]);

    expect(onBudgetUpdated).toHaveBeenCalledWith(sampleBudgets[0]);
  });

  it("deletes a budget after confirmation", async () => {
    const user = userEvent.setup();

    getBudgets.mockResolvedValue(sampleBudgets);
    deleteBudget.mockResolvedValue(null);

    render(<BudgetOverview selectedMonth="2026-12" />);

    await screen.findByText("Food & Dining");

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(deleteButtons[0]);

    expect(window.confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(deleteBudget).toHaveBeenCalledWith(1);
    });
  });

  it("does not delete when confirmation is cancelled", async () => {
    const user = userEvent.setup();

    window.confirm.mockReturnValue(false);
    getBudgets.mockResolvedValue(sampleBudgets);

    render(<BudgetOverview selectedMonth="2026-12" />);

    await screen.findByText("Food & Dining");

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(deleteButtons[0]);

    expect(deleteBudget).not.toHaveBeenCalled();
  });

  it("displays an error when loading budgets fails", async () => {
    getBudgets.mockRejectedValue(new Error("Unable to load budgets"));

    render(<BudgetOverview selectedMonth="2026-12" />);

    expect(
      await screen.findByText("Unable to load budgets")
    ).toBeInTheDocument();
  });
});
