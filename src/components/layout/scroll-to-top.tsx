"use client";

import { useLayoutEffect } from "react";

/**
 * Resets the window scroll position when it mounts. Used on the "ticket
 * created" landing so a form opened from a scrolled page does not leave the
 * new ticket partly hidden under the sticky mobile header.
 */
export function ScrollToTop() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return null;
}
