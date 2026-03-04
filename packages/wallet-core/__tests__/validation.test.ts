import {
  sanitizeEmail,
  sanitizeName,
  sanitizeInterests,
} from "../src/validation";

describe("sanitizeEmail", () => {
  it("accepts and normalizes a valid email", () => {
    expect(sanitizeEmail("  Test@Example.COM  ")).toBe("test@example.com");
  });

  it("throws on invalid email", () => {
    expect(() => sanitizeEmail("not-an-email")).toThrow("Invalid email");
  });
});

describe("sanitizeName", () => {
  it("strips HTML/XSS from name", () => {
    const result = sanitizeName("<b>John</b>");
    expect(result).not.toContain("<b>");
    expect(result).toContain("John");
  });

  it("throws on empty name", () => {
    expect(() => sanitizeName("   ")).toThrow("Name cannot be empty");
  });

  it("truncates name to 50 characters", () => {
    const longName = "A".repeat(100);
    expect(sanitizeName(longName).length).toBe(50);
  });
});

describe("sanitizeInterests", () => {
  it("strips non-alphanumeric characters", () => {
    const result = sanitizeInterests(["Gaming!", "Art<>", "Music & Dance"]);
    expect(result).toEqual(["Gaming", "Art", "Music  Dance"]);
  });

  it("limits to 10 items", () => {
    const manyItems = Array.from({ length: 15 }, (_, i) => `Item${i}`);
    expect(sanitizeInterests(manyItems).length).toBe(10);
  });

  it("handles empty input", () => {
    expect(sanitizeInterests([])).toEqual([]);
  });
});
