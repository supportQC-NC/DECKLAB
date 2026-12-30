// Tests du cache TTL (audit 2026-12-30, §7.1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { cacheGet, cacheSet, cacheDel, cached } from "../utils/ttlCache.js";

test("set puis get avant expiration", () => {
  cacheSet("t:a", { x: 1 }, 5000);
  assert.deepEqual(cacheGet("t:a"), { x: 1 });
});

test("expire après le TTL", async () => {
  cacheSet("t:b", "val", 10);
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(cacheGet("t:b"), undefined);
});

test("cacheDel par préfixe", () => {
  cacheSet("setting:x", 1, 5000);
  cacheSet("setting:y", 2, 5000);
  cacheSet("plan:z", 3, 5000);
  cacheDel("setting:");
  assert.equal(cacheGet("setting:x"), undefined);
  assert.equal(cacheGet("setting:y"), undefined);
  assert.equal(cacheGet("plan:z"), 3);
});

test("cached() n'appelle le loader qu'une fois tant que le TTL court", async () => {
  let calls = 0;
  const loader = async () => {
    calls += 1;
    return "db-value";
  };
  assert.equal(await cached("t:c", 5000, loader), "db-value");
  assert.equal(await cached("t:c", 5000, loader), "db-value");
  assert.equal(calls, 1);
});

test("cached() met aussi null en cache (clé absente en base)", async () => {
  let calls = 0;
  const loader = async () => {
    calls += 1;
    return null;
  };
  assert.equal(await cached("t:d", 5000, loader), null);
  assert.equal(await cached("t:d", 5000, loader), null);
  assert.equal(calls, 1);
});
