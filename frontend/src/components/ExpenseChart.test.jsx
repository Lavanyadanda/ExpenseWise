import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ExpenseChart from "./ExpenseChart";

describe("ExpenseChart Component", () => {
  it("renders the expense analytics heading", () => {
    render(<ExpenseChart />);

    expect(screen.getByText("Expense Analytics"))
      .toBeInTheDocument();
  });

  it("displays an empty message when no expenses exist", () => {
    render(<ExpenseChart expenses={[]} />);

    expect(
      screen.getByText("No expenses available to display.")
    ).toBeInTheDocument();
  });

  it("displays expense categories", () => {
    const expenses = [
      { id: 1, category: "Food & Dining", amount: 1000 },
      { id: 2, category: "Shopping", amount: 500 },
    ];

    render(<ExpenseChart expenses={expenses} />);

    expect(screen.getByText("Food & Dining"))
      .toBeInTheDocument();

    expect(screen.getByText("Shopping"))
      .toBeInTheDocument();
  });

  it("displays the individual expense amounts", () => {
    const expenses = [
      { id: 1, category: "Food & Dining", amount: 1000 },
      { id: 2, category: "Shopping", amount: 500 },
    ];

    render(<ExpenseChart expenses={expenses} />);

    expect(screen.getByText("₹1,000")).toBeInTheDocument();
    expect(screen.getByText("₹500")).toBeInTheDocument();
  });

  it("combines expenses belonging to the same category", () => {
    const expenses = [
      { id: 1, category: "Food & Dining", amount: 1000 },
      { id: 2, category: "Food & Dining", amount: 500 },
    ];

    render(<ExpenseChart expenses={expenses} />);

    expect(screen.getAllByText("Food & Dining")).toHaveLength(1);
    expect(screen.getByText("₹1,500")).toBeInTheDocument();
  });
});
