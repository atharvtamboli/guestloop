const day = 86_400_000;

export function guestReminder(
  now: number,
  reward?: { issued: number; redeemed: boolean },
  birthday?: string,
) {
  if (!now || !reward) return null;
  if (birthday) {
    const [, month, date] = birthday.split("-").map(Number);
    const today = new Date(now);
    for (let offset = 0; offset <= 7; offset++) {
      const target = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + offset,
      );
      if (target.getMonth() + 1 === month && target.getDate() === date) {
        return offset === 0
          ? "Happy birthday! Ask about your birthday gift at Grove."
          : "Your birthday is coming up. Ask about your birthday gift at Grove.";
      }
    }
  }
  const elapsed = now - reward.issued;
  if (!reward.redeemed && elapsed >= 7 * day && elapsed < 14 * day) {
    const daysLeft = Math.ceil((14 * day - elapsed) / day);
    return `Your free appetizer is waiting. ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left to use your reward.`;
  }
  return null;
}
