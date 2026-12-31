/** Both apply: the short one against spam, the long one against heavy use. */
const limits = [
  { questions: 5, within: 30 * 1000 },
  { questions: 20, within: 10 * 60 * 1000 },
];
const longest = Math.max(...limits.map(({ within }) => within));
/** When each visitor asked the questions that still count. */
const asked = new Map<string, number[]>();
let cleaned = 0;

/**
 * Counts a question, unless the visitor asked too many already. Per server
 * instance; the spend limit in the Claude Console is the hard cap.
 */
export function isLimited(visitor: string, now = Date.now()) {
  const recent = (times: number[]) => times.filter((time) => now - time < longest);
  if (now - cleaned >= longest) {
    cleaned = now;
    for (const [other, times] of asked) if (!recent(times).length) asked.delete(other);
  }
  const times = recent(asked.get(visitor) ?? []);
  const limited = limits.some(
    ({ questions, within }) => times.filter((time) => now - time < within).length >= questions,
  );
  if (!limited) asked.set(visitor, [...times, now]);
  return limited;
}
