import fs from "fs";
import path from "path";

export const DATA_PATH = path.join(process.cwd(), "data", "products.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export interface ProductRecord {
  id: number;
  name: string;
  imageFilename: string;
}

export function getUploadDir(): string {
  return UPLOAD_DIR;
}

export function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

export function ensureDataDir(): void {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function readProducts(): ProductRecord[] {
  if (!fs.existsSync(DATA_PATH)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    const data = JSON.parse(raw) as unknown;
    return Array.isArray(data) ? (data as ProductRecord[]) : [];
  } catch {
    return [];
  }
}

export function writeProducts(products: ProductRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(DATA_PATH, JSON.stringify(products, null, 2), "utf-8");
}

export function nextId(products: ProductRecord[]): number {
  if (products.length === 0) return 1;
  return Math.max(...products.map((p) => p.id)) + 1;
}
