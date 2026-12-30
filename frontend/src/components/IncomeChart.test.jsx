import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import IncomeChart from "./IncomeChart";

describe("IncomeChart Component", () => {
  it("renders the income analytics heading", () => {
    render(<IncomeChart />);

    expect(screen.getByText("Income Analytics"))
      .toBeInTheDocument();
  });

  it("displays an empty message when no income exists", () => {
    render(<IncomeChart income={[]} />);

    expect(
      screen.getByText("No income available to display.")
    ).toBeInTheDocument();
  });

  it("displays income categories", () => {
    const income = [
      { id: 1, category: "Salary", amount: 50000 },
      { id: 2, category: "Freelancing", amount: 10000 },
    ];

    render(<IncomeChart income={income} />);

    expect(screen.getByText("Salary")).toBeInTheDocument();
    expect(screen.getByText("Freelancing")).toBeInTheDocument();
  });

  it("displays the individual income amounts", () => {
    const income = [
      { id: 1, category: "Salary", amount: 50000 },
      { id: 2, category: "Freelancing", amount: 10000 },
    ];

    render(<IncomeChart income={income} />);

    expect(screen.getByText("₹50,000")).toBeInTheDocument();
    expect(screen.getByText("₹10,000")).toBeInTheDocument();
  });
  it("combines income belonging to the same category", () => {
    const income = [
      { id: 1, category: "Salary", amount: 30000 },
      { id: 2, category: "Salary", amount: 20000 },
    ];

    render(<IncomeChart income={income} />);

    expect(screen.getAllByText("Salary")).toHaveLength(1);
    expect(screen.getByText("₹50,000")).toBeInTheDocument();
  });
});
