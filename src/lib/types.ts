export interface Car {
  id: string;
  make: string;
  model: string;
  variant: string;
  priceLakh: number;
  bodyType: string;
  fuel: string;
  mileageKmpl: number;
  safetyRating: number;
  seats: number;
  segment: string;
  features: string[];
  transmission: string;
}

export interface CarScore extends Car {
  score: number;
  reasons: string[];
}

export type Priority = "safety" | "mileage" | "features" | "price";

export interface Preferences {
  budgetMin: number;
  budgetMax: number;
  bodyTypes: string[];
  fuel: string[];
  seats: number;
  priorities: Priority[]; // ordered, most important first
  transmission: "Any" | "Manual" | "Automatic";
}

export interface SavedShortlist {
  id: string;
  name: string;
  createdAt: string;
  preferences: Preferences;
  carIds: string[];
}
