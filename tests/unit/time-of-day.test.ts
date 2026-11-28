import { describe, expect, test } from "vitest";
import { DEFAULT_TIME, TIME_IDS, parseTime, timeBootScript, timeFromDataset } from "@/lib/time-of-day";

describe("parseTime", () => {
  test("accepts the three times of day", () => {
    for (const t of TIME_IDS) expect(parseTime(t)).toBe(t);
  });
  test("falls back to night for anything else, including the old auto", () => {
    expect(DEFAULT_TIME).toBe("night");
    for (const bad of [null, undefined, "", "auto", "noon", 3, {}]) expect(parseTime(bad)).toBe("night");
  });
});

describe("timeBootScript", () => {
  const run = (stored: string | null) => {
    const dataset: Record<string, string> = {};
    const fakeWindow = { document: { documentElement: { dataset } }, sessionStorage: { getItem: () => stored } };
    new Function("window", "document", "sessionStorage", timeBootScript())(fakeWindow, fakeWindow.document, fakeWindow.sessionStorage);
    return dataset.time;
  };
  test("opens on night by default", () => {
    expect(run(null)).toBe("night");
  });
  test("honours a choice saved for this visit, the same way parseTime does", () => {
    for (const t of TIME_IDS) expect(run(t)).toBe(t);
  });
  test("ignores junk and the old auto in storage", () => {
    for (const bad of ["<script>", "auto", ""]) expect(run(bad)).toBe("night");
  });
});

describe("timeFromDataset", () => {
  test("passes through a known time", () => {
    for (const t of TIME_IDS) expect(timeFromDataset(t)).toBe(t);
  });
  test("falls back to night", () => {
    expect(timeFromDataset(undefined)).toBe("night");
    expect(timeFromDataset("auto")).toBe("night");
  });
});
