"use client";

import { useState } from "react";
import type { SizeOption } from "@/lib/stock";

/**
 * All 26 buttons arrive in the server HTML at their final size. Client state
 * only changes paint (colours, the inset ring) and the status line's text.
 *
 * Every button: 109 × 56 at a 375 px viewport (3 × 1fr in 343 px with 8 px gaps),
 * 1 px border in every state, same padding, same font weights.
 */
export function SizeGrid({ sizes }: { sizes: SizeOption[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState("Select a size");

  function tap(size: SizeOption) {
    if (size.state === "soldout") {
      setStatus(`${size.label} is sold out`);
      return; // selection unchanged
    }
    setSelected(size.sku);
    setStatus(`${size.label} · EU ${size.eu}${size.state === "low" ? " · Low stock" : ""}`);
  }

  return (
    <>
      <div
        data-testid="size-grid"
        role="group"
        aria-labelledby="select-size"
        className="grid grid-cols-3 gap-2 px-4"
      >
        {sizes.map((size) => {
          const isSelected = selected === size.sku;
          const soldOut = size.state === "soldout";
          return (
            <button
              key={size.sku}
              type="button"
              data-size-button
              data-testid={soldOut ? "size-button-sold-out" : "size-button"}
              data-stock={size.state}
              aria-pressed={isSelected}
              aria-disabled={soldOut || undefined}
              aria-label={`${size.label}, EU ${size.eu}${
                size.state === "low" ? ", low stock" : soldOut ? ", sold out" : ""
              }`}
              onClick={() => tap(size)}
              className={[
                // Geometry: identical in every state.
                "relative box-border flex h-14 w-full flex-col items-center justify-center",
                "rounded-md border border-solid p-0 text-center",
                "touch-manipulation select-none [-webkit-tap-highlight-color:transparent]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]",
                // Paint only, per state.
                soldOut
                  ? "strike-diagonal cursor-not-allowed border-[#E5E5E5] bg-[#F5F5F5] text-[#9E9EA0]"
                  : isSelected
                    ? "border-[#111] bg-[#111] text-white shadow-[inset_0_0_0_1px_#111]"
                    : "border-[#CACACB] bg-white text-[#111] active:bg-[#F2F2F2]",
              ].join(" ")}
            >
              <span aria-hidden className="block text-[15px] leading-5 font-semibold">
                {size.men}
              </span>
              <span aria-hidden className="block text-[13px] leading-4 font-normal">
                {size.women}
              </span>
              {size.state === "low" && (
                // Absolutely positioned: takes no layout space.
                <span
                  aria-hidden
                  data-low-dot
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-amber-500"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Fixed-height status line: one line, never wraps, never grows. */}
      <p
        aria-live="polite"
        data-status-line
        className="mx-4 mt-3 h-5 truncate text-[14px] leading-5 text-[#111]"
      >
        {status}
      </p>
    </>
  );
}
