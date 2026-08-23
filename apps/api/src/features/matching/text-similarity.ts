const stopWords = new Set([
  "a", "an", "and", "at", "by", "for", "found", "from", "i", "in", "is", "it", "lost",
  "my", "near", "of", "on", "the", "to", "was", "with",
]);

const synonymGroups = [
  ["backpack", "rucksack", "bookbag"],
  ["black", "dark", "charcoal"],
  ["blue", "navy", "indigo"],
  ["gray", "grey", "silver"],
  ["earbuds", "earphones", "airpods"],
  ["laptop", "notebook"],
  ["mobile", "phone", "smartphone"],
  ["purse", "handbag"],
  ["spectacles", "glasses"],
  ["charger", "adapter"],
] as const;

const synonymLookup = new Map<string, string>();
for (const group of synonymGroups) for (const value of group) synonymLookup.set(value, group[0]);

export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value: string) {
  const normalized = normalizeText(value);
  if (!normalized) return [];
  return normalized
    .split(" ")
    .filter((token) => token.length > 1 && !stopWords.has(token))
    .map((token) => synonymLookup.get(token) ?? token)
    .map((token) => (token.length > 3 && token.endsWith("s") && !token.endsWith("ss") ? token.slice(0, -1) : token));
}

export function tokenSimilarity(left: string, right: string) {
  const leftTokens = new Set(tokenize(left));
  const rightTokens = new Set(tokenize(right));
  if (!leftTokens.size || !rightTokens.size) return 0;

  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  const jaccard = intersection / union;
  const containment = intersection / Math.min(leftTokens.size, rightTokens.size);
  return Math.min(1, jaccard * 0.35 + containment * 0.65);
}
