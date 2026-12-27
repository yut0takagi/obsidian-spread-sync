import { describe, it, expect } from "vitest";
import { SHEETS_ENDPOINT, isGoogleEndpoint, sheetsEndpoint } from "../src/settings/defaults";

describe("isGoogleEndpoint", () => {
  it.each([
    SHEETS_ENDPOINT,
    "https://sheets.googleapis.com/v4/spreadsheets/",
    "https://SHEETS.googleapis.com/v4/spreadsheets",
  ])("accepts %s", (url) => expect(isGoogleEndpoint(url)).toBe(true));

  it.each([
    "http://sheets.googleapis.com/v4/spreadsheets",
    "https://example.com/v4/spreadsheets",
    "https://sheets.googleapis.com.example.com/",
    "https://evilgoogleapis.com/",
    "https://sheets.googleapis.com@example.com/",
    "https://user:pw@sheets.googleapis.com/",
    "http://127.0.0.1:8080",
    "sheets.googleapis.com",
    "",
  ])("refuses %s", (url) => expect(isGoogleEndpoint(url)).toBe(false));
});

describe("sheetsEndpoint", () => {
  it("falls back to the official endpoint when a saved override is refused", () => {
    expect(sheetsEndpoint(null)).toBe(SHEETS_ENDPOINT);
    expect(sheetsEndpoint("http://example.com")).toBe(SHEETS_ENDPOINT);
    expect(sheetsEndpoint("https://sheets.googleapis.com/v5")).toBe("https://sheets.googleapis.com/v5");
  });
});
