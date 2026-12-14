import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../tools/free-resume-maker/index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../tools/free-resume-maker/tool.js", import.meta.url), "utf8");

function setup() {
  const entry = (fields) => {
    const buttons = {};
    return {
      querySelectorAll(selector) {
        assert.equal(selector, "[name]");
        return Object.entries(fields).map(([name, value]) => ({ name, value }));
      },
      querySelector(selector) {
        return buttons[selector] ||= { setAttribute() {} };
      },
    };
  };
  const defaults = { experience: [{ role: "", company: "", bullets: "" }], education: [], projects: [] };
  const sections = Object.entries(defaults).map(([id, rows]) => ({
    dataset: { resumeSection: id, entryLabel: id },
    rows,
    querySelectorAll(selector) {
      assert.equal(selector, "[data-resume-entry]");
      return this.rows.map(entry);
    },
    querySelector() { return {}; },
  }));
  const controls = {};
  for (const id of ["resume-form", "resume-preview", "download-resume-pdf", "toggle-resume-example", "open-resume-print", "resume-export-status", "resume-entry-status"]) {
    controls[id] = {
      style: {}, attributes: {}, handlers: {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      setAttribute(name, value) { this.attributes[name] = value; },
    };
  }
  const form = controls["resume-form"];
  form.querySelectorAll = () => sections;
  const values = {};
  const downloads = [], blobs = [];
  const document = {
    querySelector(selector) { return controls[selector.slice(1)]; },
    createElement() {
      return { click() { downloads.push({ filename: this.download, target: this.target, rel: this.rel }); }, remove() {} };
    },
    body: { append() {} },
  };
  class FormData {
    get(name) { return values[name]; }
    values() { return [...Object.values(values), ...sections.flatMap(({rows}) => rows.flatMap(Object.values))]; }
  }
  class Blob {
    constructor(parts, options) { this.parts = parts; this.type = options.type; }
  }
  const URL = {
    createObjectURL(blob) { blobs.push(blob); return "blob:fixture"; },
    revokeObjectURL() {},
  };
  runInNewContext(js, { document, FormData, Blob, URL, setTimeout() {} });
  return { form, values, sections, downloads, blobs, preview: controls["resume-preview"], example: controls["toggle-resume-example"], download: controls["download-resume-pdf"], print: controls["open-resume-print"], status: controls["resume-export-status"] };
}

test("production HTML starts every resume field blank", () => {
  const form = html.match(/<form [^>]*id="resume-form"[\s\S]*?<\/form>/)[0];
  assert.doesNotMatch(form, /\bvalue="/);
  assert.doesNotMatch(form, /<textarea[^>]*>[^<]+<\/textarea>/);
  assert.match(html, /No account, payment, or app download required/);
});

test("fictional preview does not touch personal input; PDF only contains typed fields", () => {
  const s = setup();
  assert.equal(s.download.disabled, true);
  assert.equal(s.print.hidden, true);
  assert.doesNotMatch(s.preview.srcdoc, /Alex Johnson/);
  s.values.name = "Fictional Audit Patron";
  s.sections[0].rows = [{ role: "Library volunteer", company: "Example Community Center", bullets: "Sorted 40 donated books." }];
  s.form.handlers.input();
  assert.equal(s.download.disabled, false);
  s.example.handlers.click();
  assert.match(s.preview.srcdoc, /Fictional example/);
  assert.match(s.preview.srcdoc, /Alex Johnson/);
  assert.equal(s.values.name, "Fictional Audit Patron");
  assert.equal(s.download.disabled, true);
  s.download.handlers.click();
  assert.equal(s.blobs.length, 0);
  s.example.handlers.click();
  assert.equal(s.download.disabled, false);
  assert.doesNotMatch(s.preview.srcdoc, /Alex Johnson/);
  s.download.handlers.click();
  assert.equal(s.downloads[0].filename, "jobhunter-classic-resume.pdf");
  assert.equal(s.blobs[0].type, "application/pdf");
  const pdf = s.blobs[0].parts.join("");
  assert.match(pdf, /^%PDF-1\.4/);
  assert.match(pdf, /Fictional Audit Patron/);
  assert.match(pdf, /Sorted 40 donated books/);
  assert.doesNotMatch(pdf, /Northwind|alex@example|State University|Customer Success/);
});

test("characters the lightweight generator cannot represent use an isolated print view", () => {
  const s = setup();
  Object.assign(s.values, { name: "Mariam Élan", summary: "رتبت 40 كتابًا في المكتبة." });
  s.form.handlers.input();
  assert.equal(s.download.disabled, true);
  assert.equal(s.print.hidden, false);
  assert.match(s.status.textContent, /print layout/);
  s.download.handlers.click();
  assert.equal(s.blobs.length, 0);
  s.print.handlers.click();
  assert.equal(s.blobs[0].type, "text/html;charset=utf-8");
  assert.equal(s.downloads[0].target, "_blank");
  assert.equal(s.downloads[0].rel, "noopener");
  assert.match(s.blobs[0].parts[0], /Mariam Élan/);
  assert.match(s.blobs[0].parts[0], /dir="auto">رتبت 40 كتابًا في المكتبة\./);
  assert.match(s.blobs[0].parts[0], /Print \/ Save PDF/);
  assert.doesNotMatch(s.blobs[0].parts[0], /Alex Johnson/);
});

test("enter does not submit personal details", () => {
  const s = setup();
  let prevented = false;
  s.form.handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
});


test("preview and PDF preserve each section’s entry order, omit blanks, and paginate", () => {
  const s = setup();
  s.values.name = "Fixture Candidate";
  s.sections[0].rows = [
    { role: "Second Job", company: "Fixture B", bullets: Array.from({length: 65}, (_, i) => "Achievement " + (i + 1)).join("\n") },
    { role: "", company: "", bullets: "" },
    { role: "First Job", company: "Fixture A", bullets: "First job outcome." },
  ];
  s.sections[1].rows = [{ degree: "Second Degree", school: "Fixture U" }, { degree: "First Degree", school: "Fixture C" }];
  s.sections[2].rows = [{ projectName: "Second Project", projectSummary: "Project B work" }, { projectName: "First Project", projectSummary: "Project A work" }];
  s.form.handlers.input();
  s.download.handlers.click();
  const preview = s.preview.srcdoc;
  const pdf = s.blobs[0].parts.join("");
  for (const output of [preview, pdf]) {
    for (const [first, second] of [["Second Job", "First Job"], ["Second Degree", "First Degree"], ["Second Project", "First Project"]]) {
      assert.notEqual(output.indexOf(first), -1);
      assert.notEqual(output.indexOf(second), -1);
      assert.ok(output.indexOf(first) < output.indexOf(second));
    }
    assert.match(output, /Achievement 65/);
    assert.doesNotMatch(output, /Northwind|State University|Customer Help Center Refresh/);
  }
  assert.match(pdf, /\/Count [2-9]/);
  assert.equal((preview.match(/<div class="entry">/g) || []).length, 6);
});

test("a Unicode character in a later repeated entry routes to the print layout", () => {
  const s = setup();
  s.values.name = "Fixture Candidate";
  s.sections[2].rows = [{ projectName: "First" }, { projectName: "<مكتبة>", projectSummary: "مشروع تجريبي" }];
  s.form.handlers.input();
  assert.equal(s.download.disabled, true);
  assert.equal(s.print.hidden, false);
  s.print.handlers.click();
  const print = s.blobs[0].parts[0];
  assert.match(print, /&lt;مكتبة&gt;/);
  assert.doesNotMatch(print, /<مكتبة>/);
  assert.ok(print.indexOf("First") < print.indexOf("مشروع تجريبي"));
});
