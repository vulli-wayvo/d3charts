import { vi } from 'vitest';

// Only define ResizeObserver if it doesn't already exist in the global scope
if (typeof global.ResizeObserver === 'undefined') {
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  global.ResizeObserver = ResizeObserver;
}
Element.prototype.scrollIntoView = vi.fn();
