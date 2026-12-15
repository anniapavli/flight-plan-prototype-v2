// Only first visits to known items trigger rewards.
export function createExploration(items) {
  const valid = new Set(items);
  const seen = new Set();
  return {
    visit(item) {
      if (!valid.has(item) || seen.has(item)) return false;
      seen.add(item);
      return true;
    },
    has: item => seen.has(item),
    get complete() { return valid.size > 0 && seen.size === valid.size; },
    clear: () => seen.clear()
  };
}
