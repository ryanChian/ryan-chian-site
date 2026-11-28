import { describe, expect, test } from "vitest";
import { DEFAULT_TIME_MODE, TIME_IDS, parseTimeMode, resolveTime, timeForHour, timeBootScript, timeFromDataset } from "@/lib/time-of-day";

describe("timeForHour", () => {
  test("mornings are sunrise", () => {
    for (const h of [5, 8, 11.99]) expect(timeForHour(h)).toBe("sunrise");
  });
  test("afternoons and evenings are sunset", () => {
    for (const h of [12, 15, 17.5]) expect(timeForHour(h)).toBe("sunset");
  });
  test("late evening through the small hours is night", () => {
    for (const h of [18, 22, 0, 3, 4.99]) expect(timeForHour(h)).toBe("night");
  });
  test("rejects hours outside a day", () => {
    expect(() => timeForHour(-1)).toThrow(RangeError);
    expect(() => timeForHour(24)).toThrow(RangeError);
    expect(() => timeForHour(Number.NaN)).toThrow(RangeError);
  });
});

describe("resolveTime", () => {
  test("auto follows the visitor's local clock", () => {
    expect(resolveTime("auto", new Date(2026, 0, 1, 7, 30))).toBe("sunrise");
    expect(resolveTime("auto", new Date(2026, 0, 1, 21, 0))).toBe("night");
  });
  test("a manual choice wins over the clock", () => {
    expect(resolveTime("sunset", new Date(2026, 0, 1, 7, 30))).toBe("sunset");
  });
});

describe("parseTimeMode", () => {
  test("accepts every known mode", () => {
    for (const m of ["auto", ...TIME_IDS]) expect(parseTimeMode(m)).toBe(m);
  });
  test("falls back to auto for anything else", () => {
    for (const bad of [null, undefined, "", "noon", 3, {}]) expect(parseTimeMode(bad)).toBe("night");
  });
});

describe("timeBootScript", () => {
  const run = (hour: number, stored: string | null) => {
    const dataset: Record<string, string> = {};
    const fakeWindow = {
      document: { documentElement: { dataset } },
      sessionStorage: { getItem: () => stored },
      Date: class extends Date {
        getHours() {
          return hour;
        }
      },
    };
    new Function("window", "document", "sessionStorage", "Date", timeBootScript())(fakeWindow, fakeWindow.document, fakeWindow.sessionStorage, fakeWindow.Date);
    return dataset.time;
  };
  test("opens on night by default, whatever the hour", () => {
    expect(DEFAULT_TIME_MODE).toBe("night");
    for (let h = 0; h < 24; h++) expect(run(h, null)).toBe("night");
  });
  test("follows the clock like timeForHour when the visitor chose Auto", () => {
    for (let h = 0; h < 24; h++) expect(run(h, "auto")).toBe(timeForHour(h));
  });
  test("honours a manual choice saved for this visit", () => {
    expect(run(8, "night")).toBe("night");
  });
  test("ignores junk in storage", () => {
    expect(run(8, "<script>")).toBe("night");
  });
});

describe("timeFromDataset", () => {
  test("passes through a known time", () => {
    for (const t of TIME_IDS) expect(timeFromDataset(t)).toBe(t);
  });
  test("falls back to sunrise when missing or unknown", () => {
    expect(timeFromDataset(undefined)).toBe("night");
    expect(timeFromDataset("auto")).toBe("night");
  });
});
