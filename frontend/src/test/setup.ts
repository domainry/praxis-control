import { afterEach } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { url: "https://console.example.com" });
if (!dom.window.PointerEvent) {
  (dom.window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent = dom.window.MouseEvent;
}
if (!dom.window.Element.prototype.hasPointerCapture) {
  dom.window.Element.prototype.hasPointerCapture = () => false;
}
if (!dom.window.Element.prototype.setPointerCapture) {
  dom.window.Element.prototype.setPointerCapture = () => {};
}
if (!dom.window.Element.prototype.releasePointerCapture) {
  dom.window.Element.prototype.releasePointerCapture = () => {};
}
if (!dom.window.Element.prototype.scrollIntoView) {
  dom.window.Element.prototype.scrollIntoView = () => {};
}
if (!dom.window.requestAnimationFrame) {
  dom.window.requestAnimationFrame = (callback: FrameRequestCallback) => Number(setTimeout(() => callback(Date.now()), 0));
}
if (!dom.window.cancelAnimationFrame) {
  dom.window.cancelAnimationFrame = (id: number) => clearTimeout(id);
}
Object.defineProperties(globalThis, {
  window: { value: dom.window, configurable: true }, document: { value: dom.window.document, configurable: true }, navigator: { value: dom.window.navigator, configurable: true },
  requestAnimationFrame: { value: dom.window.requestAnimationFrame.bind(dom.window), configurable: true },
  cancelAnimationFrame: { value: dom.window.cancelAnimationFrame.bind(dom.window), configurable: true },
  HTMLElement: { value: dom.window.HTMLElement, configurable: true }, Element: { value: dom.window.Element, configurable: true }, Node: { value: dom.window.Node, configurable: true },
  HTMLFormElement: { value: dom.window.HTMLFormElement, configurable: true }, HTMLInputElement: { value: dom.window.HTMLInputElement, configurable: true },
  HTMLSelectElement: { value: dom.window.HTMLSelectElement, configurable: true }, HTMLButtonElement: { value: dom.window.HTMLButtonElement, configurable: true },
  SVGElement: { value: dom.window.SVGElement, configurable: true }, DocumentFragment: { value: dom.window.DocumentFragment, configurable: true },
  ShadowRoot: { value: dom.window.ShadowRoot, configurable: true }, Range: { value: dom.window.Range, configurable: true },
  NodeFilter: { value: dom.window.NodeFilter, configurable: true }, Event: { value: dom.window.Event, configurable: true }, EventTarget: { value: dom.window.EventTarget, configurable: true },
  CustomEvent: { value: dom.window.CustomEvent, configurable: true }, FocusEvent: { value: dom.window.FocusEvent, configurable: true }, MouseEvent: { value: dom.window.MouseEvent, configurable: true },
  PointerEvent: { value: dom.window.PointerEvent, configurable: true }, KeyboardEvent: { value: dom.window.KeyboardEvent, configurable: true },
  MutationObserver: { value: dom.window.MutationObserver, configurable: true }, getComputedStyle: { value: dom.window.getComputedStyle.bind(dom.window), configurable: true },
});
if (!globalThis.ResizeObserver) globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
if (!globalThis.DOMRect) {
  globalThis.DOMRect = class DOMRect {
    x = 0; y = 0; width = 0; height = 0; top = 0; right = 0; bottom = 0; left = 0;
    constructor(x = 0, y = 0, width = 0, height = 0) {
      this.x = x; this.y = y; this.width = width; this.height = height;
      this.top = y; this.left = x; this.right = x + width; this.bottom = y + height;
    }
    static fromRect(other?: DOMRectInit) { return new DOMRect(other?.x ?? 0, other?.y ?? 0, other?.width ?? 0, other?.height ?? 0); }
    toJSON() { return { x: this.x, y: this.y, width: this.width, height: this.height, top: this.top, right: this.right, bottom: this.bottom, left: this.left }; }
  } as unknown as typeof DOMRect;
}
const { cleanup } = await import("@testing-library/react");
afterEach(() => cleanup());
