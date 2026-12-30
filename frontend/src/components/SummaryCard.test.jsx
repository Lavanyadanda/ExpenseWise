import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SummaryCard from "./SummaryCard";

describe("SummaryCard Component", () => {
  it("renders the card title", () => {
    render(
      <SummaryCard
        title="Total Income"
        amount="₹50,000"
        description="Income this month"
      />
    );

    expect(screen.getByText("Total Income"))
      .toBeInTheDocument();
  });

  it("renders the amount", () => {
    render(
      <SummaryCard
        title="Total Expenses"
        amount="₹5,000"
        description="Expenses this month"
      />
    );

    expect(screen.getByText("₹5,000"))
      .toBeInTheDocument();
  });

  it("renders the description", () => {
    render(
      <SummaryCard
        title="Balance"
        amount="₹45,000"
        description="Your remaining balance"
      />
    );

    expect(screen.getByText("Your remaining balance"))
      .toBeInTheDocument();
  });
});
