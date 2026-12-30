
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor ,fireEvent} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddBudget from "./AddBudget";
import { saveBudget } from "../services/budgetService";

vi.mock("../services/budgetService", () => ({
  saveBudget: vi.fn(),
}));

describe("AddBudget Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the budget form", () => {
    render(<AddBudget selectedMonth="2026-12" />);

    expect(screen.getByText("Set Monthly Budget")).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget amount/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /save budget/i })).toBeInTheDocument();
  });

  it("allows entering a budget amount", async () => {
    const user = userEvent.setup();

    render(<AddBudget selectedMonth="2026-12" />);

    const amount = screen.getByLabelText(/budget amount/i);
    await user.type(amount, "5000");

    expect(amount).toHaveValue(5000);
  });

  it("saves a valid budget", async () => {
    const user = userEvent.setup();
    const onBudgetAdded = vi.fn();

    saveBudget.mockResolvedValue({});

    render(
      <AddBudget
        selectedMonth="2026-12"
        onBudgetAdded={onBudgetAdded}
      />
    );

    await user.type(screen.getByLabelText(/budget amount/i), "5000");
    await user.click(screen.getByRole("button", { name: /save budget/i }));

    await waitFor(() => {
      expect(saveBudget).toHaveBeenCalledWith({
        month: "2026-12",
        category: "Overall",
        amount: 5000,
      });
    });

    expect(onBudgetAdded).toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Budget saved successfully!"
    );
  });

  it("displays an error for an invalid month", async () => {
    const user = userEvent.setup();

    render(<AddBudget selectedMonth="invalid" />);

    await user.type(screen.getByLabelText(/budget amount/i), "5000");
    await user.click(screen.getByRole("button", { name: /save budget/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please select a valid budget month."
    );

    expect(saveBudget).not.toHaveBeenCalled();
  });

  it("displays an error when the amount is zero", async () => {
    const user = userEvent.setup();

    render(
      <AddBudget
        selectedMonth="2026-12"
        onBudgetAdded={vi.fn()}
      />
    );

    const amountInput = screen.getByLabelText(/budget amount/i);

    await user.clear(amountInput);
    await user.type(amountInput, "0");

    fireEvent.submit(amountInput.closest("form"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please enter a budget amount greater than zero."
    );
  });

  it("displays an error when saving fails", async () => {
    const user = userEvent.setup();

    saveBudget.mockRejectedValue(new Error("Server error"));

    render(<AddBudget selectedMonth="2026-12" />);

    await user.type(screen.getByLabelText(/budget amount/i), "5000");
    await user.click(screen.getByRole("button", { name: /save budget/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Server error");
  });

  it("shows edit mode when editing a budget", () => {
    const editingBudget = {
      id: 1,
      category: "Food & Dining",
      budget: 3000,
    };

    render(
      <AddBudget
        selectedMonth="2026-12"
        editingBudget={editingBudget}
      />
    );

    expect(screen.getByText("Edit Monthly Budget")).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toHaveValue("Food & Dining");
    expect(screen.getByLabelText(/budget amount/i)).toHaveValue(3000);
    expect(screen.getByRole("button", { name: /update budget/i })).toBeInTheDocument();
  });
});
