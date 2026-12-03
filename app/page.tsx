import { getProduct } from "@/lib/stock";
import { SizeGrid } from "./components/SizeGrid";

/**
 * First screen at 375 × 667 (see pegasus-43-phone-page-plan.md §1):
 *   header        0–56    (56)
 *   hero          56–356  (5:4 → 375 × 300)
 *   name/price    356–444 (88)
 *   size heading  444–484 (40)
 *   size key      484–512 (28)
 *   size row 1    512–568 (56)
 */
export default async function Page() {
  const product = await getProduct();

  return (
    <main className="mx-auto w-full max-w-[375px] pb-6">
      <header className="flex h-14 items-center border-b border-[#E5E5E5] px-2">
        <a
          href="/"
          className="flex h-12 min-w-12 items-center px-2 text-[18px] leading-6 font-semibold tracking-tight"
        >
          Nike
        </a>
      </header>

      {/* Fixed 5:4 placeholder (375 × 300) until the real photo is supplied. */}
      <div
        data-testid="main-photo"
        role="img"
        aria-label={`${product.name} photo (placeholder)`}
        className="flex aspect-[5/4] w-full items-center justify-center bg-[#F5F5F5] text-[13px] leading-5 text-[#9E9EA0]"
      >
        Photo coming soon
      </div>

      <section className="h-[88px] px-4 pt-4">
        <h1 className="h-7 truncate text-[22px] leading-7 font-semibold">{product.name}</h1>
        <p className="h-5 truncate text-[14px] leading-5 text-[#707072]">{product.colorway}</p>
        <p data-testid="price" className="h-6 truncate text-[16px] leading-6 font-semibold">{product.price}</p>
      </section>

      <section aria-labelledby="select-size">
        <h2 id="select-size" className="flex h-10 items-center px-4 text-[16px] leading-6 font-semibold">
          Select Size
        </h2>
        {/*
          Key: one fixed 28 px line, so it can't move the grid. Hidden from
          screen readers because every button's label already says
          "low stock" or "sold out".
        */}
        <div
          aria-hidden
          data-size-key
          className="flex h-7 items-start gap-5 overflow-hidden px-4 text-[13px] leading-4 whitespace-nowrap text-[#707072]"
        >
          <span className="flex h-4 items-center gap-1.5">
            <span className="block size-1.5 shrink-0 rounded-full bg-amber-500" />
            Low stock
          </span>
          <span className="flex h-4 items-center gap-1.5">
            <span className="strike-diagonal box-border block h-3 w-4 shrink-0 rounded-[3px] border border-solid border-[#E5E5E5] bg-[#F5F5F5]" />
            Sold out
          </span>
        </div>
        <SizeGrid sizes={product.sizes} />
      </section>
    </main>
  );
}
