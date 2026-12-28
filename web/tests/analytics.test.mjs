import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const CODE = read("../assets/analytics.js");

function load(url) {
  const dom = new JSDOM("<head><script></script></head>", { url, runScripts: "outside-only" });
  dom.window.eval(CODE);
  return dom.window;
}

test("analytics starts on the live site only", () => {
  assert.equal(load("https://jobsboard.dev/").posthog._i.length, 1);
  for (const url of ["http://localhost:8000/", "https://someone.github.io/jobboard/", "https://notjobsboard.dev/"]) {
    const win = load(url);
    assert.equal(win.posthog, undefined, url);
    assert.equal(win.document.querySelectorAll("script[src]").length, 0, url);
  }
});

test("search text is removed from every URL sent; other filters stay", () => {
  const send = load("https://jobsboard.dev/").posthog._i[0][1].before_send;
  const out = send({ event: "$pageview",
    properties: { $current_url: "https://jobsboard.dev/?q=secret&category=backend", $referrer: "$direct", n: 1 },
    $set_once: { $initial_current_url: "https://jobsboard.dev/?category=data&q=secret" } });
  assert.equal(out.properties.$current_url, "https://jobsboard.dev/?category=backend");
  assert.equal(out.properties.$referrer, "$direct");
  assert.equal(out.properties.n, 1);
  assert.doesNotMatch(JSON.stringify(out), /secret/);
  assert.equal(send(null), null);
});

test("every hand-written page loads analytics once", () => {
  for (const page of ["index.html", "import.html", "about/index.html", "spec/index.html"]) {
    assert.equal(read(`../${page}`).match(/assets\/analytics\.js/g)?.length, 1, page);
  }
});
