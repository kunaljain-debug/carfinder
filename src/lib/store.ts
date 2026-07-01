import fs from "fs";
import path from "path";
import { SavedShortlist } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "shortlists.json");

function ensureStore(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf-8");
}

export function getAllShortlists(): SavedShortlist[] {
  ensureStore();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw) as SavedShortlist[];
  } catch {
    return [];
  }
}

export function saveShortlist(item: SavedShortlist): void {
  ensureStore();
  const all = getAllShortlists();
  all.unshift(item);
  fs.writeFileSync(DATA_FILE, JSON.stringify(all, null, 2), "utf-8");
}

export function deleteShortlist(id: string): void {
  ensureStore();
  const all = getAllShortlists().filter((s) => s.id !== id);
  fs.writeFileSync(DATA_FILE, JSON.stringify(all, null, 2), "utf-8");
}
