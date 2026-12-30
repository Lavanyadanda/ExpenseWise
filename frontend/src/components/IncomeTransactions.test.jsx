import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import IncomeTransactions from "./IncomeTransactions";

const mockGetIncome = vi.fn();
const mockUpdateIncome = vi.fn();
const mockDeleteIncome = vi.fn();

vi.mock("../services/incomeService", () => ({
  getIncome: (...args) => mockGetIncome(...args),
  updateIncome: (...args) => mockUpdateIncome(...args),
  deleteIncome: (...args) => mockDeleteIncome(...args),
}));

vi.mock("../context/PreferencesContext", () => ({
  usePreferences: () => ({
    formatCurrency: (amount) => `₹${amount}`,
    formatDate: (date) => date,
  }),
}));

const sampleIncome = [
  {
    id: 1,
    income_name: "Monthly Salary",
    amount: 50000,
    category: "Salary",
    date: "2026-12-01",
  },
  {
    id: 2,
    income_name: "Freelance Work",
    amount: 10000,
    category: "Freelancing",
    date: "2026-12-10",
  },
];

describe("IncomeTransactions Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetIncome.mockResolvedValue(sampleIncome);
  });

  it("renders the income transactions heading", async () => {
    render(<IncomeTransactions />);

    expect(
      screen.getByText("Income Transactions")
    ).toBeInTheDocument();

    await screen.findByText("Monthly Salary");
  });
  it("displays income records", async () => {
    render(<IncomeTransactions />);

    expect(await screen.findByText("Monthly Salary"))
      .toBeInTheDocument();

    expect(screen.getByText("Freelance Work"))
      .toBeInTheDocument();
  });

  it("displays the correct income record count", async () => {
    render(<IncomeTransactions />);

    expect(
      await screen.findByText(/Showing 2 of 2 income records/i)
    ).toBeInTheDocument();
  });

  it("filters income using the search field", async () => {
    const user = userEvent.setup();

    render(<IncomeTransactions />);

    await screen.findByText("Monthly Salary");

    await user.type(
      screen.getByPlaceholderText(/search income name/i),
      "Freelance"
    );

    expect(screen.getByText("Freelance Work"))
      .toBeInTheDocument();

    expect(screen.queryByText("Monthly Salary"))
      .not.toBeInTheDocument();
  });

  it("displays an empty message when there are no records", async () => {
    mockGetIncome.mockResolvedValue([]);

    render(<IncomeTransactions />);

    expect(
      await screen.findByText(/No income records yet/i)
    ).toBeInTheDocument();
  });

  it("opens the edit income form", async () => {
    const user = userEvent.setup();

    render(<IncomeTransactions />);

    await screen.findByText("Monthly Salary");

    const salaryRow = screen
      .getByText("Monthly Salary")
      .closest(".transaction-item");

    await user.click(
      salaryRow.querySelector('[title="Edit income"]')
    );

    const editForm = document.querySelector(".edit-expense-form");

    expect(editForm).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /edit income/i })
    ).toBeInTheDocument();

    expect(
      within(editForm).getByDisplayValue("Monthly Salary")
    ).toBeInTheDocument();
  });

  it("displays an error when income loading fails", async () => {
    mockGetIncome.mockRejectedValue(new Error("Unable to load income"));

    render(<IncomeTransactions />);

    expect(
      await screen.findByText("Unable to load income")
    ).toBeInTheDocument();
  });
});
