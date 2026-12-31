// A tiny in-app history, so a Back button knows whether going back stays inside VibePath.
// Landing on a page from outside (or opening it in a new tab) leaves the stack at one entry, and Back then goes to
// the page's parent instead of out of the site.
const stack: string[] = [];

export function recordNav(path: string): void {
  if (stack[stack.length - 1] === path) return;
  if (stack.length >= 2 && stack[stack.length - 2] === path) { stack.pop(); return; } // the browser Back button
  stack.push(path);
  if (stack.length > 60) stack.shift();
}

export const canGoBackInApp = (): boolean => stack.length > 1;
export const previousPath = (): string | null => (stack.length > 1 ? stack[stack.length - 2] : null);
export const resetNavHistory = (): void => { stack.length = 0; };

/** Where Back should go: the previous in-app page when there is one, otherwise the given parent route. */
export function backTarget(fallback: string): { mode: "history" | "link"; href: string } {
  const prev = previousPath();
  return prev ? { mode: "history", href: prev } : { mode: "link", href: fallback };
}
