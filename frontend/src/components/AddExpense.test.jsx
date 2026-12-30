
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddExpense from "./AddExpense";

vi.mock("../services/expenseService", () => ({
  addExpense: vi.fn(),
}));

vi.mock("../context/NotificationContext", () => ({
  useNotifications: () => ({
    addNotification: vi.fn(),
  }),
}));

describe("AddExpense Component", () => {
  it("renders the expense form", () => {
    render(<AddExpense onExpenseAdded={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /add expense/i })
    ).toBeInTheDocument();
  });

  it("displays expense name and amount fields", () => {
    render(<AddExpense onExpenseAdded={vi.fn()} />);

    expect(
      screen.getByLabelText(/expense name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/amount/i)
    ).toBeInTheDocument();
  });

  it("allows entering expense details", async () => {
    const user = userEvent.setup();

    render(<AddExpense onExpenseAdded={vi.fn()} />);

    await user.type(
      screen.getByLabelText(/expense name/i),
      "Lunch"
    );

    await user.type(
      screen.getByLabelText(/amount/i),
      "250"
    );

    expect(screen.getByLabelText(/expense name/i))
      .toHaveValue("Lunch");

    expect(screen.getByLabelText(/amount/i))
      .toHaveValue(250);
  });
});
