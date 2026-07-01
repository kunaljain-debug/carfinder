import cars from "./cars.json";
import { Car, CarScore, Preferences, Priority } from "./types";

const ALL_CARS = cars as Car[];

const DEFAULT_PRIORITY_ORDER: Priority[] = ["safety", "mileage", "features", "price"];

function weightFor(priority: Priority, priorities: Priority[]): number {
  const order = priorities.length > 0 ? priorities : DEFAULT_PRIORITY_ORDER;
  const idx = order.indexOf(priority);
  if (idx === -1) return 1;
  // first priority gets weight 4, then 3, 2, 1
  return Math.max(4 - idx, 1);
}

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 1;
  return (value - min) / (max - min);
}

export function recommend(prefs: Preferences): CarScore[] {
  // Hard filters first
  let pool = ALL_CARS.filter((c) => {
    if (c.priceLakh > prefs.budgetMax * 1.1) return false; // small flex above budget
    if (prefs.bodyTypes.length > 0 && !prefs.bodyTypes.includes(c.bodyType)) return false;
    if (prefs.fuel.length > 0 && !prefs.fuel.includes(c.fuel)) return false;
    if (c.seats < prefs.seats) return false;
    if (prefs.transmission !== "Any" && c.transmission !== prefs.transmission) return false;
    return true;
  });

  // If filters are too strict, relax body type / fuel constraint to avoid empty results
  if (pool.length === 0) {
    pool = ALL_CARS.filter((c) => c.priceLakh <= prefs.budgetMax * 1.25 && c.seats >= prefs.seats);
  }
  if (pool.length === 0) pool = ALL_CARS;

  const mileageMin = Math.min(...pool.map((c) => c.mileageKmpl));
  const mileageMax = Math.max(...pool.map((c) => c.mileageKmpl));
  const featureCountMax = Math.max(...pool.map((c) => c.features.length));
  const budgetMid = (prefs.budgetMin + prefs.budgetMax) / 2;

  const scored: CarScore[] = pool.map((c) => {
    const reasons: string[] = [];

    const safetyScore = c.safetyRating / 5;
    const mileageScore = normalize(c.mileageKmpl, mileageMin, mileageMax);
    const featuresScore = featureCountMax > 0 ? c.features.length / featureCountMax : 0;
    // price/value score: within budget scores high (slightly favoring cheaper), over budget decays fast
    let priceScore: number;
    if (c.priceLakh <= prefs.budgetMax) {
      const spread = Math.max(prefs.budgetMax - prefs.budgetMin, 1);
      const norm = Math.max(0, Math.min(1, normalize(c.priceLakh, prefs.budgetMin, prefs.budgetMin + spread)));
      priceScore = 1 - 0.25 * norm;
    } else {
      const overBudget = c.priceLakh - prefs.budgetMax;
      priceScore = Math.max(0, 0.75 - overBudget / Math.max(prefs.budgetMax, 1));
    }

    const wSafety = weightFor("safety", prefs.priorities);
    const wMileage = weightFor("mileage", prefs.priorities);
    const wFeatures = weightFor("features", prefs.priorities);
    const wPrice = weightFor("price", prefs.priorities);
    const totalWeight = wSafety + wMileage + wFeatures + wPrice;

    const score =
      (safetyScore * wSafety + mileageScore * wMileage + featuresScore * wFeatures + priceScore * wPrice) /
      totalWeight;

    if (c.safetyRating >= 5) reasons.push("5-star safety rating");
    if (c.mileageKmpl === mileageMax) reasons.push("best-in-shortlist mileage");
    if (c.priceLakh <= prefs.budgetMax) reasons.push("within your budget");
    else reasons.push(`₹${(c.priceLakh - prefs.budgetMax).toFixed(1)}L over budget`);
    if (c.features.length === featureCountMax) reasons.push("most loaded on features");

    return { ...c, score: Math.max(0, Math.min(1, Math.round(score * 1000) / 1000)), reasons };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 12);
}

export function getCarById(id: string): Car | undefined {
  return ALL_CARS.find((c) => c.id === id);
}

export function getAllCars(): Car[] {
  return ALL_CARS;
}
