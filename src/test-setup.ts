import "@testing-library/jest-dom/vitest";

Object.defineProperty(document, "elementsFromPoint", {
  configurable: true,
  value: () => [],
});

HTMLElement.prototype.setPointerCapture = () => undefined;
