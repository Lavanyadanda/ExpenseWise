import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiRequest } from "./apiRequest";

describe("apiRequest Service", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends a request with credentials included", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    });

    await apiRequest("/health");

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:5002/health",
      expect.objectContaining({
        credentials: "include",
      })
    );
  });

  it("returns JSON response data", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: "healthy" }),
    });

    const result = await apiRequest("/health");

    expect(result).toEqual({ status: "healthy" });
  });

  it("returns null for a 204 response", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 204,
    });

    const result = await apiRequest("/expenses/1");

    expect(result).toBeNull();
  });

  it("throws an error for an expired session", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: "Unauthorized" }),
    });

    await expect(apiRequest("/expenses"))
      .rejects.toThrow("Session expired. Please login again.");
  });

  it("throws the server error message", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: "Invalid input" }),
    });

    await expect(apiRequest("/expenses"))
      .rejects.toThrow("Invalid input");
  });

  it("handles backend connection failure", async () => {
    fetch.mockRejectedValue(new Error("Network error"));

    await expect(apiRequest("/expenses"))
      .rejects.toThrow("Unable to connect to ExpenseWise server.");
  });
});
