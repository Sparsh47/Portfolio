import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { directoryVisitorStore, firestoreVisitorStore } from "../src/lib/visitor-counter.ts";
import { visitorResponse } from "../src/lib/visitor-request.ts";

const origin = "https://portfolio.example";

function post(id, headers = {}) {
  return new Request(origin + "/api/visitors", {
    method: "POST",
    headers: { origin, "user-agent": "Mozilla/5.0", "x-atlas-visitor": id, ...headers },
  });
}

async function temporaryStore(t) {
  const temp = await mkdtemp(join(tmpdir(), "visitor-test-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const directory = join(temp, "counter");
  return { directory, store: directoryVisitorStore(directory) };
}

test("anonymous visits persist across store instances, with one receipt per profile across parallel requests", async t => {
  const { directory, store } = await temporaryStore(t);
  assert.equal(await store.read(), 0);
  const ids = Array.from({ length: 9 }, () => randomUUID());
  const calls = ids.flatMap(id => [id, id, id]).map(id => directoryVisitorStore(directory).record(id));
  await Promise.all(calls);
  assert.equal(await directoryVisitorStore(directory).read(), ids.length);
  const receipts = await readdir(directory);
  assert.ok(receipts.every(name => /^[0-9a-f]{64}$/.test(name)));
  assert.equal(await store.record(ids[0].toUpperCase()), ids.length);
});

test("a visit sets a private scoped cookie, and a retry or stale browser ID reuses it", async t => {
  const { store } = await temporaryStore(t);
  const id = randomUUID();
  const send = req => visitorResponse(req, () => store);
  const res = await send(post(id));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { count: 1 });
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  const cookie = res.headers.get("set-cookie");
  for (const expected of ["HttpOnly", "SameSite=Lax", "Secure", "Path=/api/visitors"]) assert.ok(cookie.includes(expected));
  for (const candidate of [randomUUID(), id, "cookie"]) {
    const repeat = await send(post(candidate, { cookie: cookie.split(";")[0] }));
    assert.deepEqual(await repeat.json(), { count: 1 });
  }
});

test("reads, prefetches, crawlers and storage-blocked clients add no visits", async t => {
  const { store } = await temporaryStore(t);
  const id = randomUUID();
  for (const req of [new Request(origin + "/api/visitors"), post(id, { "sec-purpose": "prefetch;prerender" }),
    post(id, { "user-agent": "Googlebot/2.1" }), post("cookie")]) {
    const res = await visitorResponse(req, () => store);
    assert.deepEqual(await res.json(), { count: 0 });
    assert.equal(res.headers.get("set-cookie"), null);
  }
  assert.equal((await visitorResponse(post("invalid"), () => store)).status, 400);
  assert.equal((await visitorResponse(post(id, { origin: "https://other.example" }), () => store)).status, 403);
  assert.equal((await visitorResponse(post(id, { "sec-fetch-site": "cross-site" }), () => store)).status, 403);
  assert.equal(await store.read(), 0);
  const unavailable = await visitorResponse(post(id), () => { throw Error("private details"); });
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { error: "Visitor count unavailable" });
});

test("Firestore commits an atomic create-only receipt and a numeric transform for the same aggregate", async () => {
  const seen = new Set();
  let total = 0;
  const store = firestoreVisitorStore(async (op, body) => {
    if (op === "batchGet") {
      const doc = body.documents[0];
      return total ? [{ found: { name: doc, fields: { count: { integerValue: String(total) } } } }] : [{ missing: doc }];
    }
    assert.equal(op, "commit");
    assert.equal(body.writes.length, 2);
    const [receipt, aggregate] = body.writes;
    assert.deepEqual(receipt.currentDocument, { exists: false });
    assert.deepEqual(aggregate.updateTransforms, [{ fieldPath: "count", increment: { integerValue: "1" } }]);
    assert.deepEqual(aggregate.updateMask, { fieldPaths: [] });
    assert.ok(aggregate.update.name.endsWith("/documents/portfolioMetrics/visitors"));
    const prefix = aggregate.update.name + "/receipts/";
    assert.ok(receipt.update.name.startsWith(prefix));
    assert.match(receipt.update.name.slice(prefix.length), /^[0-9a-f]{64}$/);
    if (seen.has(receipt.update.name)) throw { response: { data: { error: { status: "ALREADY_EXISTS" } } } };
    seen.add(receipt.update.name);
    return { writeResults: [{}, { transformResults: [{ integerValue: String(++total) }] }] };
  });
  const id = randomUUID();
  assert.equal(await store.read(), 0);
  assert.deepEqual(await Promise.all([store.record(id), store.record(id), store.record(id)]), [1, 1, 1]);
  assert.equal(await store.record(randomUUID()), 2);
  assert.equal(await store.read(), 2);
});

test("an unreadable, malformed, negative or unsafe Firestore count remains unavailable", async () => {
  for (const value of [undefined, "-1", "1.2", "9007199254740992"]) {
    const store = firestoreVisitorStore(async (_, { documents: [name] }) => [{ found: { name, fields: { count: { integerValue: value } } } }]);
    await assert.rejects(store.read());
  }
  const denied = firestoreVisitorStore(async () => { throw Error("Permission denied"); });
  await assert.rejects(denied.read());
  await assert.rejects(denied.record(randomUUID()));
});

test("a failed Firestore precondition only counts as a retry if the receipt exists", async () => {
  let exists = true;
  const store = firestoreVisitorStore(async (operation, body) => {
    if (operation === "commit") throw { response: { data: { error: { status: "FAILED_PRECONDITION" } } } };
    const name = body.documents[0];
    if (name.includes("/receipts/")) return [exists ? { found: { name } } : { missing: name }];
    return [{ found: { name, fields: { count: { integerValue: "3" } } } }];
  });
  assert.equal(await store.record(randomUUID()), 3);
  exists = false;
  await assert.rejects(store.record(randomUUID()));
});
