import { describe, it, expect } from "vitest";
import { renderTableElement, toTableModel } from "../src/renderer/tableFormatter";
import { FakeEl } from "./fakeEl";

describe("toTableModel", () => {
  it("uses the first row as the header", () => {
    expect(toTableModel([["店舗", "売上"], ["A", 100], ["B", 200]], { header: true })).toEqual({
      header: ["店舗", "売上"],
      body: [["A", "100"], ["B", "200"]],
    });
  });

  it("names the columns when there is no header (col1/col2)", () => {
    expect(toTableModel([["A", 100], ["B", 200]], { header: false })).toEqual({
      header: ["col1", "col2"],
      body: [["A", "100"], ["B", "200"]],
    });
  });

  it("transposes when requested", () => {
    const model = toTableModel([["a", 1], ["b", 2], ["c", 3]], { header: false, transpose: true });
    expect(model?.body).toEqual([["a", "b", "c"], ["1", "2", "3"]]);
  });

  it("keeps pipes and line breaks as they are", () => {
    expect(toTableModel([["x|y\nz"]], { header: false })?.body).toEqual([["x|y\nz"]]);
  });

  it("returns null for empty input", () => {
    expect(toTableModel([], { header: true })).toBeNull();
  });

  it("pads ragged rows with empty cells", () => {
    expect(toTableModel([["a", "b"], ["c"]], { header: true })?.body).toEqual([["c", ""]]);
  });
});

describe("renderTableElement", () => {
  it("puts every cell in as text", () => {
    const host = new FakeEl("div");
    renderTableElement(host.asHTMLElement(), [["h"], ["<b>x</b>"], [true]], { header: true });
    expect(host.tags()).toEqual(["div", "table", "thead", "tr", "th", "tbody", "tr", "td", "tr", "td"]);
    expect(host.texts()).toEqual(["h", "<b>x</b>", "true"]);
  });

  it("renders nothing for empty input", () => {
    const host = new FakeEl("div");
    renderTableElement(host.asHTMLElement(), [], { header: true });
    expect(host.tags()).toEqual(["div"]);
  });
});
