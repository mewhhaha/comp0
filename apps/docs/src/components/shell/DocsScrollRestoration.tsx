"use client";

import { ScrollRestoration, type Location } from "react-router";

// Firefox and WebKit fire popstate for a native fragment navigation, so the router sees a visit
// to a location it never created. Those entries all share the key "default", and restoring the
// position saved under it scrolls to where the page already was, which cancels the browser's
// own jump to the heading. A key nothing was saved under makes the router fall through to
// scrolling the fragment's element into view instead.
function getKey(location: Location) {
  return location.hash ? crypto.randomUUID() : null;
}

export function DocsScrollRestoration() {
  return <ScrollRestoration getKey={getKey} />;
}
