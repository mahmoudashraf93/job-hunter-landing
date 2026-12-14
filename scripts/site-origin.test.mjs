import { readFile } from "node:fs/promises";
import vm from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/worker.js";

test("alternate hosts and retired paths redirect once and keep the query", async () => {
  for (const origin of ["http://appjobhunter.com", "http://www.appjobhunter.com", "https://www.appjobhunter.com"]) {
    for (const [from, to] of [
      ["/", "/"], ["/tools/free-resume-maker/", "/tools/free-resume-maker/"],
      ["/guides/write-cover-letter-fast", "/guides/ai-cover-letter-generator-review-checklist/"],
      ["/privacypolicy/", "/privacy/"], ["//example.org/search", "//example.org/search"]
    ]) {
      const query = "?utm_source=test&term=a%2Bb";
      const result = await worker.fetch(new Request(origin + from + query), {});
      assert.equal(result.status, 301);
      assert.equal(result.headers.get("location"), "https://appjobhunter.com" + to + query);
    }
  }
});

test("canonical assets and local previews stay on their own origin", async () => {
  for (const origin of ["https://appjobhunter.com", "http://localhost:8787"]) {
    const url = origin + "/tools/?campaign=search";
    const result = await worker.fetch(new Request(url), { ASSETS: { fetch: req => req.url } });
    assert.equal(result, url);
  }
});

test("legacy Pages copies take visitors to their own canonical without redirecting production", async () => {
  const sitemap = await readFile("sitemap.xml", "utf8");
  for (const [, canonical] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const file = "." + new URL(canonical).pathname + "index.html";
    const html = await readFile(file, "utf8");
    const script = html.match(/<script>(if\(location\.hostname===.*?)<\/script>/)?.[1];
    assert.ok(script, file);
    for (const hostname of ["mahmoudashraf93.github.io", "appjobhunter.com", "localhost"]) {
      const redirects = [];
      const location = { hostname, search: "?ref=legacy", hash: "#example", replace: url => redirects.push(url) };
      vm.runInNewContext(script, { location, document: { querySelector: () => ({ href: canonical }) } });
      assert.deepEqual(redirects, hostname.endsWith(".github.io") ? [canonical + "?ref=legacy#example"] : []);
    }
  }
});
