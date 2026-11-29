// Whether the side bar on a desk is open (the usual) or folded down to its icons. The person's own choice, kept in their own browser, and
// put on the page before the page is drawn: without that, someone who folded it would see it open for an instant on every page they load.

export const SIDEBAR_KEY = "greecon.sidebar";

/** Runs in the head of every page, before anything is drawn. Storage can be refused (a private window, blocked site data): then the bar is open. */
export const SIDEBAR_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(SIDEBAR_KEY)})==="collapsed")document.documentElement.dataset.sidebar="collapsed"}catch(e){}`;
