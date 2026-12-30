import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  requestPasswordReset,
  resetPassword,
} from "./authService";

describe("Password Reset Auth Service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn();
  });

  it("sends a password reset request", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: "Reset instructions sent",
      }),
    });

    const result = await requestPasswordReset(
      "test@example.com"
    );

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:5002/auth/forgot-password",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "test@example.com",
        }),
      })
    );

    expect(result.message).toBe("Reset instructions sent");
  });

  it("throws an error when the forgot password request fails", async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({
        error: "Invalid request",
      }),
    });

    await expect(
      requestPasswordReset("test@example.com")
    ).rejects.toThrow("Invalid request");
  });

  it("sends a new password with the reset token", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        message: "Password reset successfully",
      }),
    });

    const result = await resetPassword(
      "sample-token",
      "NewPassword123"
    );

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:5002/auth/reset-password",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: "sample-token",
          new_password: "NewPassword123",
        }),
      })
    );

    expect(result.message).toBe("Password reset successfully");
  });

  it("throws an error when the reset password request fails", async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({
        error: "Invalid or expired reset link",
      }),
    });

    await expect(
      resetPassword("invalid-token", "NewPassword123")
    ).rejects.toThrow("Invalid or expired reset link");
  });
});
