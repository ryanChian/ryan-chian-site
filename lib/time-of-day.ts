export const TIME_IDS = Object.freeze(["sunrise", "sunset", "night"] as const);
export type TimeId = (typeof TIME_IDS)[number];
export type TimeMode = "auto" | TimeId;

/** Local hour when each painting takes over. Sunrise until noon, sunset until 6pm, then night. */
export const SUNRISE_FROM = 5;
export const SUNSET_FROM = 12;
export const NIGHT_FROM = 18;

/** What a visitor sees until they pick something else in the toggle. */
export const DEFAULT_TIME_MODE: TimeMode = "night";

/** sessionStorage key for the visitor's choice (a time of day, or "auto"); it lasts for the visit. */
export const TIME_STORAGE_KEY = "rc-time";

const HOURS_PER_DAY = 24;

export function timeForHour(hour: number): TimeId {
  if (!(hour >= 0 && hour < HOURS_PER_DAY)) throw new RangeError(`timeForHour: ${hour} is not an hour of the day`);
  if (hour >= SUNRISE_FROM && hour < SUNSET_FROM) return "sunrise";
  if (hour >= SUNSET_FROM && hour < NIGHT_FROM) return "sunset";
  return "night";
}

export function resolveTime(mode: TimeMode, now: Date): TimeId {
  return mode === "auto" ? timeForHour(now.getHours()) : mode;
}

export function parseTimeMode(raw: unknown): TimeMode {
  return raw === "auto" || TIME_IDS.includes(raw as TimeId) ? (raw as TimeMode) : DEFAULT_TIME_MODE;
}

/**
 * Inline script for <head>: sets data-time on <html> before first paint, so the right painting shows
 * with no flash. Mirrors timeForHour and parseTimeMode (night unless the visitor chose otherwise); the unit
 * tests keep them in step.
 */
export function timeBootScript(): string {
  return `(function(){try{var m=null;try{m=sessionStorage.getItem(${JSON.stringify(TIME_STORAGE_KEY)})}catch(e){}
var ok=${JSON.stringify(TIME_IDS)};var h=new Date().getHours();
var c=h>=${SUNRISE_FROM}&&h<${SUNSET_FROM}?"sunrise":h>=${SUNSET_FROM}&&h<${NIGHT_FROM}?"sunset":"night";
var t=ok.indexOf(m)>-1?m:m==="auto"?c:${JSON.stringify(DEFAULT_TIME_MODE)};
document.documentElement.dataset.time=t}catch(e){}})();`;
}

/** The painting currently showing, read from html[data-time]. Falls back to night, the default. */
export function timeFromDataset(raw: string | undefined): TimeId {
  return TIME_IDS.includes(raw as TimeId) ? (raw as TimeId) : "night";
}
