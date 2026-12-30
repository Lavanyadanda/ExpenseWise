import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddIncome from "./AddIncome";

vi.mock("../services/incomeService", () => ({
  addIncome: vi.fn(),
}));

vi.mock("../context/NotificationContext", () => ({
  useNotifications: () => ({
    addNotification: vi.fn(),
  }),
}));

describe("AddIncome Component", () => {
  it("renders the income form", () => {
    render(<AddIncome onIncomeAdded={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /add income/i })
    ).toBeInTheDocument();
  });

  it("displays income name and amount fields", () => {
    render(<AddIncome onIncomeAdded={vi.fn()} />);

    expect(screen.getByLabelText(/income name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
  });

  it("allows entering income details", async () => {
    const user = userEvent.setup();

    render(<AddIncome onIncomeAdded={vi.fn()} />);

    const nameInput = screen.getByLabelText(/income name/i);
    const amountInput = screen.getByLabelText(/amount/i);

    await user.type(nameInput, "Monthly Salary");
    await user.type(amountInput, "50000");

    expect(nameInput).toHaveValue("Monthly Salary");
    expect(amountInput).toHaveValue(50000);
  });
});
