import { describe, it, expect, vi } from "vitest";
import { registerSyncBlockProcessor, type BlockDeps } from "../src/renderer/blockProcessor";
import { CacheStore } from "../src/storage/CacheStore";
import { FakeEl } from "./fakeEl";

const render = vi.hoisted(() => vi.fn());
vi.mock("obsidian", () => ({ MarkdownRenderer: { render }, Notice: class {}, Component: class {} }));

type Processor = (source: string, el: HTMLElement, ctx: { sourcePath: string }) => Promise<void>;

function syncProcessor(values: unknown[][]): Processor {
  const processors: Record<string, Processor> = {};
  const deps = {
    sheets: { read: () => Promise.resolve({ range: "A1:B9", values }) },
    drive: {},
    cache: new CacheStore({ persist: () => {} }),
    aliases: () => ({}),
    staleTtlMs: () => 60_000,
    staleWhileRevalidate: () => false,
    onAuthError: () => {},
    isOffline: () => false,
  } as unknown as BlockDeps;
  registerSyncBlockProcessor(
    { registerMarkdownCodeBlockProcessor: (lang: string, fn: Processor) => { processors[lang] = fn; } },
    deps,
  );
  return processors["spread-sync"];
}

const BLOCK = 'id: "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefg"\nsheet: "Sheet1"\nrange: "A1:B9"';

describe("spread-sync block", () => {
  // Anyone who can edit a shared sheet decides what its cells hold.
  const hostile = [
    "`$= dv.span('x')`",
    "a\r\r```dataviewjs\rdv.span('x')\r```",
    "<img src='https://example.invalid/x.png'>",
    "![](https://example.invalid/y.png)",
    "![[Private note]]",
    "[link](https://example.invalid)",
  ];

  it("shows cells as plain text and never renders them as Markdown", async () => {
    const el = new FakeEl("div");
    await syncProcessor([["h"], ...hostile.map((v) => [v])])(BLOCK, el.asHTMLElement(), { sourcePath: "n.md" });
    expect(render).not.toHaveBeenCalled();
    expect(el.texts()).toEqual(["h", ...hostile]);
    expect(new Set(el.tags())).toEqual(new Set(["div", "table", "thead", "tbody", "tr", "th", "td"]));
  });
});
