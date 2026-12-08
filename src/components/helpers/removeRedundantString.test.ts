import removeRedundantString from './removeRedundantString';

describe("removeRedundantString", () => {
  it("should remove duplicate items separated by default separator", () => {
    const result = removeRedundantString("hello.hello.world");
    expect(result).toBe("hello. world");
  });

  it("should handle single item without separator", () => {
    const result = removeRedundantString("single");
    expect(result).toBe("single");
  });

  it("should trim whitespace from items", () => {
    const result = removeRedundantString("  hello .  world  ");
    expect(result).toBe("hello. world");
  });

  it("should preserve email format with dot separator", () => {
    const result = removeRedundantString("test@example.com.test@example.com");
    expect(result).toBe("test@example.com");
  });

  it("should not add space after dot for email format", () => {
    const input = "user@test.com";
    const result = removeRedundantString(input);
    expect(result).toContain("@");
    expect(result).not.toContain(". ");
  });

  it("should handle empty string", () => {
    const result = removeRedundantString("");
    expect(result).toBe("");
  });
});
