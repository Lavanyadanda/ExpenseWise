import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import ResetPassword from "./ResetPassword";
import { resetPassword } from "../services/authService";

vi.mock("../services/authService", () => ({
  resetPassword: vi.fn(),
}));

describe("ResetPassword Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderResetPage() {
    return render(
      <MemoryRouter
        initialEntries={[
          "/reset-password?token=test-reset-token"
        ]}
      >
        <ResetPassword />
      </MemoryRouter>
    );
  }

  it("renders the password reset form", () => {
    renderResetPage();

    expect(
      screen.getByLabelText(/new password/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/confirm password/i)
    ).toBeInTheDocument();
  });

  it("submits the new password successfully", async () => {
    const user = userEvent.setup();

    resetPassword.mockResolvedValue({
      message: "Password reset successfully",
    });

    renderResetPage();

    await user.type(
      screen.getByLabelText(/new password/i),
      "NewPassword123"
    );

    await user.type(
      screen.getByLabelText(/confirm password/i),
      "NewPassword123"
    );

    await user.click(
      screen.getByRole("button", { name: /reset password/i })
    );

    expect(resetPassword).toHaveBeenCalledWith(
      "test-reset-token",
      "NewPassword123"
    );

    expect(
      await screen.findByRole("status")
    ).toBeInTheDocument();
  });

  it("shows an error when passwords do not match", async () => {
    const user = userEvent.setup();

    renderResetPage();

    await user.type(
      screen.getByLabelText(/new password/i),
      "NewPassword123"
    );

    await user.type(
      screen.getByLabelText(/confirm password/i),
      "DifferentPassword123"
    );

    await user.click(
      screen.getByRole("button", { name: /reset password/i })
    );

    expect(
      screen.getByRole("alert")
    ).toBeInTheDocument();

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("shows an error when the password is too short", async () => {
    const user = userEvent.setup();

    renderResetPage();

    await user.type(
      screen.getByLabelText(/new password/i),
      "short"
    );

    await user.type(
      screen.getByLabelText(/confirm password/i),
      "short"
    );

    await user.click(
      screen.getByRole("button", { name: /reset password/i })
    );

    expect(
      screen.getByRole("alert")
    ).toBeInTheDocument();

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("displays an error when the reset request fails", async () => {
    const user = userEvent.setup();

    resetPassword.mockRejectedValue(
      new Error("Invalid or expired reset link")
    );

    renderResetPage();

    await user.type(
      screen.getByLabelText(/new password/i),
      "NewPassword123"
    );

    await user.type(
      screen.getByLabelText(/confirm password/i),
      "NewPassword123"
    );

    await user.click(
      screen.getByRole("button", { name: /reset password/i })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Invalid or expired reset link");
  });
});
