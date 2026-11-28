export const TIME_IDS = Object.freeze(["sunrise", "sunset", "night"] as const);
export type TimeId = (typeof TIME_IDS)[number];

/** What a visitor sees until they pick another time of day in the toggle. */
export const DEFAULT_TIME: TimeId = "night";

/** sessionStorage key for the visitor's choice; it lasts for the visit. */
export const TIME_STORAGE_KEY = "rc-time";

/** A stored or untrusted value as a time of day, or night. */
export function parseTime(raw: unknown): TimeId {
  return TIME_IDS.includes(raw as TimeId) ? (raw as TimeId) : DEFAULT_TIME;
}

/**
 * Inline script for <head>: sets data-time on <html> before first paint, so the right painting shows
 * with no flash. Mirrors parseTime; the unit tests keep them in step.
 */
export function timeBootScript(): string {
  return `(function(){try{var m=null;try{m=sessionStorage.getItem(${JSON.stringify(TIME_STORAGE_KEY)})}catch(e){}
var ok=${JSON.stringify(TIME_IDS)};
document.documentElement.dataset.time=ok.indexOf(m)>-1?m:${JSON.stringify(DEFAULT_TIME)}}catch(e){}})();`;
}

/** The painting currently showing, read from html[data-time]. Falls back to night, the default. */
export function timeFromDataset(raw: string | undefined): TimeId {
  return parseTime(raw);
}
