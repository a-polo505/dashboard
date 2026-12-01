import { formatWeeksRemaining } from "../src/components/widgets/weeksWidget/formatWeeksRemaining.js";

describe("remaining duration in weeks", () => {
  test.each([
    [1, "Less than a week"],
    [2, "Less than a week"],
    [6, "Less than a week"],
    [7, "Exactly 1 week"],
    [8, "Just over 1 week"],
    [10, "Just over 1 week"],
    [11, "Almost 2 weeks"],
    [13, "Almost 2 weeks"],
    [14, "Exactly 2 weeks"],
    [15, "Just over 2 weeks"],
    [17, "Just over 2 weeks"],
    [18, "Almost 3 weeks"],
    [20, "Almost 3 weeks"],
    [21, "Exactly 3 weeks"],
    [28, "Exactly 4 weeks"],
    [29, "Just over 4 weeks"],
    [31, "Just over 4 weeks"],
    [32, "Almost 5 weeks"],
    [34, "Almost 5 weeks"],
    [35, "Exactly 5 weeks"],
    [361, "Almost 52 weeks"],
    [362, "Almost 52 weeks"],
    [364, "Exactly 52 weeks"],
    [365, "Just over 52 weeks"],
    [366, "Just over 52 weeks"],
  ])("formats %i calendar days as %s", (days, expected) => {
    expect(formatWeeksRemaining(days)).toBe(expected);
  });
});
