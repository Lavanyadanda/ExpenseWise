import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import ForgotPassword from "./ForgotPassword";
import { requestPasswordReset } from "../services/authService";

vi.mock("../services/authService", () => ({
  requestPasswordReset: vi.fn(),
}));

describe("ForgotPassword Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the forgot password form", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("button", { name: /send reset link/i })
    ).toBeInTheDocument();
  });

  it("displays the email field", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    expect(
      screen.getByLabelText(/email/i)
    ).toBeInTheDocument();
  });

  it("submits a trimmed lowercase email", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockResolvedValue({
      message: "If an account exists with this email, password reset instructions will be sent.",
    });

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/email/i),
      "  TEST@example.com  "
    );

    await user.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    expect(requestPasswordReset).toHaveBeenCalledWith(
      "test@example.com"
    );

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent(/password reset instructions/i);
  });

  it("displays an error when the request fails", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockRejectedValue(
      new Error("Unable to send reset instructions")
    );

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/email/i),
      "test@example.com"
    );

    await user.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Unable to send reset instructions");
  });

  it("does not submit an empty email", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    expect(requestPasswordReset).not.toHaveBeenCalled();
  });
});
