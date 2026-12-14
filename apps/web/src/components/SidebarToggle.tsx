"use client";

import { useEffect, useState } from "react";
import { SIDEBAR_KEY } from "../lib/sidebar";

/**
 * Folds the side bar down to its icons, and opens it again. Only on a desk: on a phone the five places are the bar at the foot of the screen
 * and there is nothing to fold. What the person chose is kept in their own browser, and is put on the page before it is drawn (lib/sidebar.ts),
 * so this only has to read what the page already says and change it. The icon is the same in both states; the word beside it, on hover and for
 * a screen reader, says what pressing it does.
 */
export function SidebarToggle() {
  const [collapsed, setCollapsed] = useState(false);

  // The server draws the bar open. If the person had folded it, the page says so already (before it was drawn): take that.
  useEffect(() => {
    setCollapsed(document.documentElement.dataset.sidebar === "collapsed");
  }, []);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.documentElement.dataset.sidebar = next ? "collapsed" : "open";
    try {
      window.localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "open");
    } catch {
      // Storage refused: it works for this page and is open again at the next load, which is the honest fallback.
    }
  }

  return (
    <button type="button" className="sidebar-toggle" onClick={toggle} aria-expanded={!collapsed} aria-controls="sidebar" aria-label="Side bar" title={collapsed ? "Expand the side bar" : "Collapse the side bar"}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
        <path d="M9.5 4.5v15" />
      </svg>
    </button>
  );
}
