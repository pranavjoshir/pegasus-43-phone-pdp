import { readFile } from "node:fs/promises";
import path from "node:path";

/** One row of the stock snapshot file (same columns as the original stock list). */
type StockRow = {
  sku: string;
  style_code: string;
  product_name: string;
  colorway: string;
  price: number;
  size_label: string;
  size_us_men: number;
  size_us_women: number;
  size_eu: string;
  display_order: number;
  in_stock: boolean;
  stock_quantity: number;
  stock_status: "in_stock" | "low_stock" | "sold_out";
  launch_date: string;
};

export type StockState = "in" | "low" | "soldout";

/** What the size grid needs: no quantities are sent to the browser. */
export type SizeOption = {
  sku: string;
  men: string; // "M 10.5"
  women: string; // "W 12"
  eu: string; // "44.5"
  label: string; // "M 10.5 / W 12"
  state: StockState;
};

export type Product = {
  name: string;
  styleCode: string;
  colorway: string;
  price: string; // "$140"
  sizes: SizeOption[];
};

const STOCK_FILE = path.join(process.cwd(), "Pegasus Size and Stock Snapshot, 8 December 2026.json");
const EXPECTED_SIZES = 26;
const STATE: Record<StockRow["stock_status"], StockState> = {
  in_stock: "in",
  low_stock: "low",
  sold_out: "soldout",
};

const fmt = (n: number) => String(n); // 3.5 -> "3.5", 5 -> "5"

/**
 * Reads the stock file on the server and checks it, so a bad file fails the
 * build instead of rendering a grid with the wrong number of buttons.
 */
export async function getProduct(): Promise<Product> {
  const rows: StockRow[] = JSON.parse(await readFile(STOCK_FILE, "utf8"));

  const fail = (msg: string): never => {
    throw new Error(`Stock file check failed: ${msg}`);
  };
  if (!Array.isArray(rows) || rows.length !== EXPECTED_SIZES) {
    fail(`expected ${EXPECTED_SIZES} rows, got ${Array.isArray(rows) ? rows.length : "none"}`);
  }
  if (new Set(rows.map((r) => r.sku)).size !== rows.length) fail("duplicate SKU");

  const sorted = [...rows].sort((a, b) => a.display_order - b.display_order);
  sorted.forEach((r, i) => {
    if (r.display_order !== i + 1) fail(`display_order gap at ${i + 1}`);
    if (!(r.stock_status in STATE)) fail(`unknown stock_status "${r.stock_status}" (${r.sku})`);
    const soldOut = r.stock_status === "sold_out";
    if (soldOut !== !r.in_stock || soldOut !== (r.stock_quantity === 0)) {
      fail(`in_stock / stock_quantity / stock_status disagree (${r.sku})`);
    }
    const label = `M ${fmt(r.size_us_men)} / W ${fmt(r.size_us_women)}`;
    if (label !== r.size_label) fail(`size_label "${r.size_label}" != "${label}" (${r.sku})`);
  });

  // Name, colorway and price are shown once, from the first row.
  const first = sorted[0];
  return {
    name: first.product_name,
    styleCode: first.style_code,
    colorway: first.colorway,
    price: new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD", // the file has no currency field; USD assumed (US sizing)
      minimumFractionDigits: Number.isInteger(first.price) ? 0 : 2,
    }).format(first.price),
    sizes: sorted.map((r) => ({
      sku: r.sku,
      men: `M ${fmt(r.size_us_men)}`,
      women: `W ${fmt(r.size_us_women)}`,
      eu: r.size_eu,
      label: r.size_label,
      state: STATE[r.stock_status],
    })),
  };
}
