export function formatWeeksRemaining(daysLeft) {
  if (daysLeft < 7) return "Less than a week";

  const remainder = daysLeft % 7;
  const weeks = Math.floor(daysLeft / 7) + (remainder > 3 ? 1 : 0);
  let prefix = "Exactly";
  if (remainder > 0) prefix = remainder <= 3 ? "Just over" : "Almost";

  return `${prefix} ${weeks} week${weeks === 1 ? "" : "s"}`;
}
