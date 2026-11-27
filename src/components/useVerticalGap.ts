import { useLayoutEffect, useState, type RefObject } from "react";

/**
 * Measures the vertical distance in pixels from the bottom of `upperRef` to
 * the top of `lowerRef`. It re-measures on window resize and whenever either
 * element or its container changes size. Returns `undefined` until measured.
 */
export function useVerticalGap(
  upperRef: RefObject<HTMLElement | null>,
  lowerRef: RefObject<HTMLElement | null>,
): number | undefined {
  const [gap, setGap] = useState<number>();

  useLayoutEffect(() => {
    const upper = upperRef.current;
    const lower = lowerRef.current;
    if (!upper || !lower) return;

    const measure = () => {
      const distance = lower.getBoundingClientRect().top - upper.getBoundingClientRect().bottom;
      setGap(Math.max(0, Math.round(distance)));
    };

    measure();
    window.addEventListener("resize", measure);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    for (const element of [upper, lower, upper.parentElement, lower.parentElement]) {
      if (element) observer?.observe(element);
    }
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [upperRef, lowerRef]);

  return gap;
}
