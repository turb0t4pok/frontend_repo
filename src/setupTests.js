import "@testing-library/jest-dom";
import { vi } from "vitest";

// jsdom does not implement scrolling or matchMedia; the app guards matchMedia itself.
window.scrollTo = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();
