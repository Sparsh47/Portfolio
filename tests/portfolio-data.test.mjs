import assert from "node:assert/strict";
import test from "node:test";
import { getPortfolioData } from "../src/lib/portfolio-data.ts";

const database = "/v1/projects/portfolio-website-copy/databases/(default)/documents";
const string = stringValue => ({ stringValue });
const document = (collection, id, fields) => ({ name: database + "/" + collection + "/" + id, fields });

test("reads v1 document fields from the duplicate, including a second page of projects", async t => {
  const reads = [];
  t.mock.method(globalThis, "fetch", async input => {
    const url = new URL(input);
    assert.equal(url.origin, "https://firestore.googleapis.com");
    assert.ok(url.pathname.startsWith(database + "/"));
    const collection = url.pathname.split("/").at(-1);
    reads.push(collection);
    if (collection !== "projects") return Response.json({});
    if (url.searchParams.has("pageToken")) {
      assert.equal(url.searchParams.get("pageToken"), "next-results");
      return Response.json({ documents: [document(collection, "second", { title: string("Second fixture") })] });
    }
    return Response.json({
      documents: [document(collection, "first", {
        title: string("First fixture"), desc: string("A test project."),
        image1: string("/project1a.png"), image2: string("https://example.org/second.png"),
        skills: { arrayValue: { values: [{ mapValue: { fields: { text: string("TypeScript") } } }] } },
        links: { mapValue: { fields: { githubUrl: string("javascript:bad()") } } },
      })], nextPageToken: "next-results",
    });
  });
  const progress = [];
  const data = await getPortfolioData(undefined, count => progress.push(count));
  assert.deepEqual(reads.sort(), ["projects", "projects", "services", "testimonials", "work-ex"]);
  assert.deepEqual(progress, [1, 2, 3, 4]);
  assert.deepEqual(data.unavailable, []);
  assert.deepEqual(data.projects.map(p => p.id), ["first", "second"]);
  assert.deepEqual(data.projects[0].images, ["/project1a.png", "https://example.org/second.png"]);
  assert.deepEqual(data.projects[0].technologies, ["TypeScript"]);
  assert.equal(data.projects[0].description, "A test project.");
  assert.equal(data.projects[0].githubUrl, "");
});

test("keeps successful reads and distinguishes an empty collection from a denied one", async t => {
  t.mock.method(globalThis, "fetch", async input => {
    const collection = new URL(input).pathname.split("/").at(-1);
    if (collection === "testimonials") return new Response(null, { status: 403 });
    if (collection === "services") return Response.json({ documents: [
      document("services", "design", { title: string("Design"), desc: string("Design work") }),
    ] });
    return Response.json({});
  });
  const data = await getPortfolioData();
  assert.deepEqual(data.unavailable, ["testimonials"]);
  assert.deepEqual(data.services, [{ id: "design", title: "Design", description: "Design work" }]);
  assert.deepEqual(data.projects, []);
  assert.deepEqual(data.testimonials, []);
});
