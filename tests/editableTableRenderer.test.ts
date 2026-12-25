import { describe, it, expect, vi } from "vitest";

// The obsidian package ships types only, so give the renderer a stand-in Notice.
vi.mock("obsidian", () => ({ Notice: class {} }));

import {
  checkExternalChange,
  rememberModifiedTime,
  type EditableRenderOpts,
} from "../src/renderer/editableTableRenderer";
import { CacheStore } from "../src/storage/CacheStore";

const KEY = "sheet-id|Sheet1|A1:B2";

function makeOpts(cache: CacheStore, driveModifiedTime: string): EditableRenderOpts {
  return {
    spreadsheetId: "sheet-id",
    sheet: "Sheet1",
    range: "A1:B2",
    header: false,
    values: [],
    deps: {
      sheets: {} as EditableRenderOpts["deps"]["sheets"],
      drive: {
        getModifiedTime: vi.fn().mockResolvedValue(driveModifiedTime),
      } as unknown as EditableRenderOpts["deps"]["drive"],
      cache,
      cacheKey: KEY,
    },
  };
}

function cacheWith(fileModifiedTime: string | null): CacheStore {
  const cache = new CacheStore({ persist: vi.fn() });
  cache.set(KEY, { value: [], fetchedAt: 0, fileModifiedTime });
  return cache;
}

describe("checkExternalChange", () => {
  it("reports a change when Drive's modifiedTime differs from the cached one", async () => {
    const { changed, cached } = await checkExternalChange(makeOpts(cacheWith("t1"), "t2"));
    expect(changed).toBe(true);
    expect(cached?.fileModifiedTime).toBe("t1");
  });

  it("reports no change when the modifiedTime is the same", async () => {
    const { changed } = await checkExternalChange(makeOpts(cacheWith("t1"), "t1"));
    expect(changed).toBe(false);
  });

  it("reports no change when the cache has no modifiedTime", async () => {
    const { changed } = await checkExternalChange(makeOpts(cacheWith(null), "t2"));
    expect(changed).toBe(false);
  });
});

describe("rememberModifiedTime", () => {
  it("stores Drive's new modifiedTime under the block's cache key", async () => {
    const cache = cacheWith("t1");
    await rememberModifiedTime(makeOpts(cache, "t3"), cache.get(KEY));
    expect(cache.get(KEY)?.fileModifiedTime).toBe("t3");
  });
});
