import type { ItemReport, MatchConfidence, MatchResult, MatchSignal } from "@lost-found/shared";
import { tokenSimilarity } from "./text-similarity.js";

const WEIGHTS = { category: 25, text: 30, color: 15, location: 20, time: 10 } as const;

const colorFamilies = [
  ["black", "dark", "charcoal"],
  ["blue", "navy", "indigo"],
  ["gray", "grey", "silver"],
  ["red", "maroon", "crimson"],
  ["white", "cream", "ivory"],
  ["brown", "tan", "beige"],
  ["green", "olive"],
] as const;

function colorSimilarity(left: string, right: string) {
  const direct = tokenSimilarity(left, right);
  if (direct > 0) return direct;
  const leftFamily = colorFamilies.findIndex((family) => family.some((color) => left.toLowerCase().includes(color)));
  const rightFamily = colorFamilies.findIndex((family) => family.some((color) => right.toLowerCase().includes(color)));
  return leftFamily >= 0 && leftFamily === rightFamily ? 0.9 : 0;
}

function textSimilarity(left: ItemReport, right: ItemReport) {
  const title = tokenSimilarity(left.title, right.title);
  const description = tokenSimilarity(left.description, right.description);
  return title * 0.7 + description * 0.3;
}

function locationSimilarity(left: string, right: string) {
  const similarity = tokenSimilarity(left, right);
  return similarity >= 0.5 ? Math.min(1, similarity + 0.15) : similarity;
}

function timeSimilarity(left: string, right: string) {
  const hours = Math.abs(new Date(left).getTime() - new Date(right).getTime()) / 3_600_000;
  if (hours <= 12) return 1;
  if (hours <= 24) return 0.9;
  if (hours <= 48) return 0.75;
  if (hours <= 168) return 0.4;
  if (hours <= 336) return 0.1;
  return 0;
}

function timeContextMultiplier(left: string | null, right: string | null) {
  if (!left || !right) return 1;
  const days = Math.abs(new Date(left).getTime() - new Date(right).getTime()) / 86_400_000;
  if (days > 14) return 0.65;
  if (days > 7) return 0.78;
  return 1;
}

function confidenceFor(score: number): MatchConfidence {
  if (score >= 80) return "HIGH";
  if (score >= 60) return "MEDIUM";
  return "LOW";
}

function timeReason(left: string, right: string) {
  const hours = Math.round(Math.abs(new Date(left).getTime() - new Date(right).getTime()) / 3_600_000);
  if (hours < 1) return "Reported within the same hour";
  if (hours < 24) return `Reported about ${hours} hours apart`;
  const days = Math.round(hours / 24);
  return `Reported about ${days} day${days === 1 ? "" : "s"} apart`;
}

export function matchReports(first: ItemReport, second: ItemReport): MatchResult | null {
  if (first.type === second.type) return null;
  const lostReport = first.type === "LOST" ? first : second;
  const foundReport = first.type === "FOUND" ? first : second;
  const category = lostReport.category === foundReport.category ? 1 : 0;
  const text = textSimilarity(lostReport, foundReport);
  const hasColor = Boolean(lostReport.color && foundReport.color);
  const color = hasColor ? colorSimilarity(lostReport.color!, foundReport.color!) : 0;
  const hasLocation = Boolean(lostReport.location && foundReport.location);
  const location = hasLocation ? locationSimilarity(lostReport.location!, foundReport.location!) : 0;
  const hasTime = Boolean(lostReport.occurredAt && foundReport.occurredAt);
  const time = hasTime ? timeSimilarity(lostReport.occurredAt!, foundReport.occurredAt!) : 0;

  const signals: MatchSignal[] = [
    { name: "Category", score: Math.round(category * 100), weight: WEIGHTS.category, available: true },
    { name: "Item details", score: Math.round(text * 100), weight: WEIGHTS.text, available: true },
    { name: "Color", score: Math.round(color * 100), weight: WEIGHTS.color, available: hasColor },
    { name: "Location", score: Math.round(location * 100), weight: WEIGHTS.location, available: hasLocation },
    { name: "Time", score: Math.round(time * 100), weight: WEIGHTS.time, available: hasTime },
  ];

  const available = signals.filter((signal) => signal.available);
  const availableWeight = available.reduce((sum, signal) => sum + signal.weight, 0);
  const weightedScore = available.reduce((sum, signal) => sum + signal.score * signal.weight, 0) / availableWeight;
  const categoryMismatchPenalty = category === 0 ? 0.55 : 1;
  const score = Math.round(
    weightedScore * categoryMismatchPenalty * timeContextMultiplier(lostReport.occurredAt, foundReport.occurredAt),
  );

  const reasons: string[] = [];
  if (category === 1) reasons.push(`Both reports are in ${lostReport.category}`);
  if (text >= 0.65) reasons.push("Item names and details use strongly similar terms");
  else if (text >= 0.3) reasons.push("Item names or descriptions share relevant keywords");
  if (hasColor && color >= 0.8) reasons.push(`Colors appear related (${lostReport.color} / ${foundReport.color})`);
  if (hasLocation && location >= 0.75) reasons.push("Locations strongly overlap");
  else if (hasLocation && location >= 0.35) reasons.push("Locations share a meaningful place reference");
  if (hasTime && time > 0) reasons.push(timeReason(lostReport.occurredAt!, foundReport.occurredAt!));
  if (!hasColor || !hasLocation || !hasTime) reasons.push("Score was normalized around the details both reports provide");
  if (!reasons.length) reasons.push("Few report details overlap, so this candidate has low confidence");

  return { lostReport, foundReport, score, confidence: confidenceFor(score), reasons, signals };
}
