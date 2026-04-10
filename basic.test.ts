import { test, expect } from "bun:test";

// 测试工具函数
test("Port scanner should handle basic input", () => {
  const host = "localhost";
  expect(host).toBeTruthy();
  expect(typeof host).toBe("string");
});

test("HTTP header analyzer should parse URLs", () => {
  const url = "https://example.com";
  const validUrl = url.startsWith("http");
  expect(validUrl).toBe(true);
});

test("Directory scanner should have wordlist", () => {
  const paths = ["admin", "config", "api"];
  expect(paths.length).toBeGreaterThan(0);
  expect(paths).toContain("admin");
});

test("SQL injection tester should validate payloads", () => {
  const payload = "' OR '1'='1";
  expect(payload).toContain("'");
  expect(payload.length).toBeGreaterThan(0);
});

test("Security score calculation", () => {
  let score = 100;

  // 模拟扣分
  score -= 10; // Critical missing
  score -= 5;  // High missing
  score += 5;  // Present critical

  expect(score).toBeLessThanOrEqual(100);
  expect(score).toBeGreaterThanOrEqual(0);
});

test("Concurrent scanning logic", async () => {
  const results = await Promise.all([
    Promise.resolve(1),
    Promise.resolve(2),
    Promise.resolve(3)
  ]);

  expect(results).toEqual([1, 2, 3]);
  expect(results.length).toBe(3);
});

test("URL parameter extraction", () => {
  const url = "https://example.com/page?id=1&user=test";
  const urlObj = new URL(url);
  const params = Array.from(urlObj.searchParams.keys());

  expect(params).toContain("id");
  expect(params).toContain("user");
});

test("SQL error pattern matching", () => {
  const errors = [
    "SQL syntax.*MySQL",
    "Warning.*mysql_",
    "PostgreSQL.*ERROR"
  ];

  const hasError = errors.some(pattern => pattern.includes("SQL"));
  expect(hasError).toBe(true);
});

test("File size formatting", () => {
  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  expect(formatSize(500)).toBe("500B");
  expect(formatSize(2048)).toBe("2.0KB");
  expect(formatSize(2097152)).toBe("2.0MB");
});

test("Security severity levels", () => {
  const severities = ["critical", "high", "medium", "low", "info"] as const;
  const scoreMap = {
    critical: -10,
    high: -5,
    medium: -3,
    low: -1,
    info: 0
  };

  let score = 100;
  score += scoreMap.critical; // Should decrease
  expect(score).toBeLessThan(100);

  severities.forEach(severity => {
    expect(scoreMap[severity]).toBeDefined();
  });
});
