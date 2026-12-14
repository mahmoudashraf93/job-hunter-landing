const form = document.querySelector("#resume-form");
const preview = document.querySelector("#resume-preview");
const downloadButton = document.querySelector("#download-resume-pdf");
const exampleButton = document.querySelector("#toggle-resume-example");
const printButton = document.querySelector("#open-resume-print");
const exportStatus = document.querySelector("#resume-export-status");
const entryStatus = document.querySelector("#resume-entry-status");
const groups = new Map(Array.from(form.querySelectorAll("[data-resume-section]"), (group) => [group.dataset.resumeSection, group]));
const removed = new WeakMap();
const exampleFields = {"name":"Alex Johnson","title":"Customer Success Specialist","email":"alex@example.com","phone":"(555) 010-2030","location":"Austin, TX","link":"example.com/portfolio","summary":"Customer success specialist with 4 years of experience helping SaaS customers onboard, adopt new workflows, and resolve account issues quickly.","skills":"Customer onboarding, CRM, Account management, Support operations, Documentation","role":"Customer Success Specialist","company":"Northwind Labs","jobLocation":"Remote","startDate":"2022","endDate":"Present","bullets":"Onboarded 60+ customer accounts and improved time-to-first-value with clearer setup checklists.\nBuilt support macros and documentation that reduced repeated customer questions.\nPartnered with product and sales teams to surface adoption risks and expansion opportunities.","degree":"B.A. Business Administration","school":"State University","educationDates":"2018 - 2022","projectName":"Customer Help Center Refresh","projectSummary":"Reorganized help center articles around the most common onboarding questions and support workflows."};
let showingExample = false;

const escapeHtml = (value) => String(value || "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

const field = (name) => new FormData(form).get(name)?.toString().trim() || "";
const asLines = (value) => value.split(/\n+/).map((line) => line.trim()).filter(Boolean);
const cards = (group) => Array.from(group.querySelectorAll("[data-resume-entry]"));
const inputs = (card) => Array.from(card.querySelectorAll("[name]"));
const entryData = (card) => Object.fromEntries(inputs(card).map((input) => [input.name, input.value.trim()]));
const buttonFor = (element, action) => element.querySelector('[data-entry-action="' + action + '"]');
const dateRange = (start, end) => [start, end].filter(Boolean).join(" - ");

const entrySpecs = [
  ["experience", "Experience", (x) => ({
    title: [x.role, x.company].filter(Boolean).join(" - "),
    meta: [x.jobLocation, dateRange(x.startDate, x.endDate)].filter(Boolean).join(" | "),
    bullets: asLines(x.bullets || "")
  })],
  ["education", "Education", (x) => ({
    title: [x.degree, x.school].filter(Boolean).join(" - "), meta: x.educationDates
  })],
  ["projects", "Projects", (x) => ({ title: x.projectName, body: x.projectSummary })],
];
const basics = ["name", "title", "email", "phone", "location", "link", "summary", "skills"];

const readResume = (example = false) => {
  const formData = example ? null : new FormData(form);
  const profile = Object.fromEntries(basics.map((name) => [name, example ? exampleFields[name] : formData.get(name)?.toString().trim() || ""]));
  return {
    ...profile,
    contact: [profile.email, profile.phone, profile.location, profile.link].filter(Boolean).join(" | "),
    skills: profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean).join(" * "),
    sections: entrySpecs.map(([key, heading, format]) => ({
      key, heading,
      entries: (example ? [exampleFields] : cards(groups.get(key)).map(entryData)).map(format)
        .filter((entry) => entry.title || entry.meta || entry.body || entry.bullets?.length)
    }))
  };
};

const section = (title, body, className = "") => body
  ? '<section class="section ' + className + '"><h2 class="section-title">' + title + '</h2>' + body + '</section>'
  : "";

const textBlock = (tag, className, value) => value
  ? '<' + tag + ' class="' + className + '" dir="auto">' + escapeHtml(value) + '</' + tag + '>'
  : "";

const entryHtml = ({ title, meta, body, bullets }) => {
  const header = textBlock("div", "entry-title", title) + textBlock("div", "entry-meta", meta);
  const list = bullets?.length ? "<ul>" + bullets.map((bullet) => textBlock("li", "bullet", bullet)).join("") + "</ul>" : "";
  return '<div class="entry">' + (header ? '<div class="entry-header">' + header + '</div>' : "") + textBlock("p", "entry-body", body) + list + '</div>';
};

const resumeDocument = (data = readResume(showingExample), printable = false) => {
  const content = [
    '<header class="header">' + textBlock("h1", "name", data.name) + textBlock("div", "title", data.title)
      + textBlock("div", "contact", data.contact) + '</header>',
    section("Summary", textBlock("p", "summary-text", data.summary), "summary"),
    section("Skills", textBlock("p", "skills", data.skills), "skills"),
    ...data.sections.map(({ heading, key, entries }) => section(heading, entries.map(entryHtml).join(""), key))
  ].join("\n");

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    escapeHtml(data.name || "Resume") +
    '</title><style>:root{--font:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;--text:#111;--muted:#555;--rule:#d6d6d6}*{box-sizing:border-box}body{font-family:var(--font);color:var(--text);font-size:12.5pt;line-height:1.4;margin:0;background:#fff;overflow-wrap:anywhere}.page{max-width:760px;padding:28px;width:100%;margin:0 auto}.header{margin-bottom:12px}.name{font-size:22pt;font-weight:700;margin:0;color:#111}.title{font-size:12.5pt;color:var(--muted);margin-top:2px}.contact{font-size:10.5pt;color:var(--muted);margin-top:6px}.section{margin-top:16px}.section-title{font-size:11pt;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--rule);padding-bottom:3px;margin:0 0 6px;color:#111}.entry{margin-bottom:10px}.entry-header{display:flex;justify-content:space-between;gap:4px 12px;flex-wrap:wrap}.entry-title{font-weight:600}.entry-meta{color:var(--muted);font-size:10.5pt}ul{margin:6px 0 0;padding-inline-start:24px}li{margin-bottom:4px}.skills,.entry-body{margin:0}.print-action{position:sticky;top:0;display:flex;align-items:center;gap:12px;padding:12px 16px;background:#eef2f6;font:15px var(--font)}.print-action button{flex:none;min-height:44px;padding:0 12px;font:inherit}@page{margin:15mm}@media print{.print-action{display:none}.page{max-width:none;padding:0}.entry-header,.section-title{break-after:avoid}.entry li{break-inside:avoid}}</style></head><body class="classic">' +
    (printable ? '<div class="print-action"><button type="button" onclick="window.print()">Print / Save PDF</button><span>On iPhone, share the print preview to Files.</span></div>' : '') +
    '<div class="page">' + (showingExample ? '<p><strong>Fictional example</strong></p>' : '') + content +
    '</div></body></html>';
};

const refreshGroup = (group) => {
  const all = cards(group);
  const label = group.dataset.entryLabel;
  all.forEach((card, index) => {
    const name = label + " " + (index + 1);
    card.querySelector("[data-entry-title]").textContent = name;
    for (const [action, verb, suffix, disabled] of [
      ["up", "Move ", " up", index === 0],
      ["down", "Move ", " down", index === all.length - 1],
      ["remove", "Remove ", "", false],
    ]) {
      const control = buttonFor(card, action);
      control.setAttribute("aria-label", verb + name + suffix);
      control.disabled = disabled;
    }
  });
  buttonFor(group, "undo").hidden = !removed.has(group);
};

const onEntryAction = (event) => {
  const control = event.target.closest("[data-entry-action]");
  if (!control || control.disabled) return;
  const action = control.dataset.entryAction;
  const group = control.closest("[data-resume-section]");
  const list = group.querySelector(".resume-entry-list");
  const card = control.closest("[data-resume-entry]");
  const label = group.dataset.entryLabel;
  let focusTarget;
  let message;
  if (action === "add") {
    const entry = group.querySelector("template").content.firstElementChild.cloneNode(true);
    list.append(entry);
    focusTarget = inputs(entry)[0];
    message = label + " " + cards(group).length + " added.";
  } else if (action === "undo") {
    const last = removed.get(group);
    if (!last) return;
    list.insertBefore(last.card, cards(group)[last.index] || null);
    removed.delete(group);
    focusTarget = inputs(last.card)[0];
    message = label + " restored.";
  } else if (action === "remove") {
    const index = cards(group).indexOf(card);
    removed.set(group, { card, index });
    card.remove();
    focusTarget = buttonFor(group, "undo");
    message = label + " " + (index + 1) + " removed. Undo is available.";
  } else {
    const sibling = action === "up" ? card.previousElementSibling : card.nextElementSibling;
    if (!sibling) return;
    if (action === "up") list.insertBefore(card, sibling);
    else list.insertBefore(sibling, card);
    const position = cards(group).indexOf(card) + 1;
    focusTarget = control;
    message = label + " moved to position " + position + " of " + cards(group).length + ".";
  }
  showingExample = false;
  refreshGroup(group);
  if (focusTarget.disabled) {
    focusTarget = buttonFor(card, action === "up" ? "down" : "up");
  }
  focusTarget.focus();
  entryStatus.textContent = message;
  render();
};

const requiresPrint = () => Array.from(new FormData(form).values())
  .some((value) => /[^\x09\x0a\x0d\x20-\x7e]/.test(value));

const render = () => {
  const hasName = Boolean(field("name"));
  const usePrint = hasName && !showingExample && requiresPrint();
  downloadButton.disabled = !hasName || showingExample || usePrint;
  printButton.hidden = !usePrint;
  printButton.style.display = usePrint ? "" : "none";
  exampleButton.textContent = showingExample ? "Back to my resume" : "Show a fictional example";
  exampleButton.setAttribute("aria-pressed", String(showingExample));
  const message = showingExample ? "Fictional example only. Return to your resume to export."
    : usePrint ? "Some characters need your browser’s print layout. Open it, then use Print and save as PDF if available."
    : hasName ? "Review your preview before downloading." : "Enter your name to enable PDF export.";
  if (exportStatus.textContent !== message) exportStatus.textContent = message;
  preview.srcdoc = resumeDocument();
};

const pdfEscape = (value) => String(value || "")
  .normalize("NFKD")
  .replace(/[^\x09\x0a\x0d\x20-\x7e]/g, "")
  .replaceAll(String.fromCharCode(92), String.fromCharCode(92) + String.fromCharCode(92))
  .replaceAll("(", String.fromCharCode(92) + "(")
  .replaceAll(")", String.fromCharCode(92) + ")")
  .replaceAll(String.fromCharCode(13), " ")
  .replaceAll(String.fromCharCode(10), " ");

const wrapText = (text, maxChars) => {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words.flatMap((word) => {
    const chunks = [];
    for (let start = 0; start < word.length; start += maxChars) chunks.push(word.slice(start, start + maxChars));
    return chunks;
  })) {
    if (!line) {
      line = word;
    } else if ((line + " " + word).length <= maxChars) {
      line += " " + word;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
};

const createPdf = (pages) => {
  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };
  const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
  const pagesId = addObject("");
  const regularFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const boldFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const pageIds = [];

  for (const commands of pages) {
    const stream = commands.join("\n");
    const contentId = addObject("<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
    const pageId = addObject("<< /Type /Page /Parent " + pagesId + " 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 " + regularFontId + " 0 R /F2 " + boldFontId + " 0 R >> >> /Contents " + contentId + " 0 R >>");
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = "<< /Type /Pages /Kids [" + pageIds.map((id) => id + " 0 R").join(" ") + "] /Count " + pageIds.length + " >>";

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += index + 1 + " 0 obj\n" + object + "\nendobj\n";
  });

  const xrefOffset = pdf.length;
  pdf += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += String(offset).padStart(10, "0") + " 00000 n \n";
  });
  pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root " + catalogId + " 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  return pdf;
};

const downloadPdf = (filename, pdf) => {
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};

const buildResumePdf = (data = readResume()) => {
  const pages = [[]];
  let y = 742;
  const margin = 54;
  const maxWidth = 504;
  const current = () => pages[pages.length - 1];
  const newPage = () => {
    pages.push([]);
    y = 742;
  };
  const textWidth = (text, size) => String(text || "").length * size * 0.48;
  const addLine = (text, options = {}) => {
    const size = options.size || 11;
    const font = options.bold ? "F2" : "F1";
    const x = options.center ? Math.max(margin, (612 - textWidth(text, size)) / 2) : margin + (options.indent || 0);
    if (y < 54) newPage();
    current().push("BT /" + font + " " + size + " Tf 1 0 0 1 " + x.toFixed(1) + " " + y.toFixed(1) + " Tm (" + pdfEscape(text) + ") Tj ET");
    y -= options.gap || Math.round(size * 1.45);
  };
  const addWrapped = (text, options = {}) => {
    const size = options.size || 11;
    const indent = options.indent || 0;
    const maxChars = Math.max(26, Math.floor((maxWidth - indent) / (size * 0.48)));
    wrapText(text, maxChars).forEach((line) => addLine(line, options));
    y -= options.after || 2;
  };
  const addSection = (title) => {
    y -= 7;
    addLine(title.toUpperCase(), { size: 10, bold: true, gap: 12 });
    current().push("0.65 w " + margin + " " + (y + 7).toFixed(1) + " m " + (612 - margin) + " " + (y + 7).toFixed(1) + " l S");
  };
  const ensureSpace = (height) => {
    if (y - height < 54 && current().length) newPage();
  };
  addWrapped(data.name || "Resume", { size: 22, bold: true, center: true, gap: 25 });
  if (data.title) addWrapped(data.title, { size: 12, center: true, gap: 16 });
  if (data.contact) addWrapped(data.contact, { size: 9.5, center: true, after: 8 });
  for (const [heading, value] of [["Summary", data.summary], ["Skills", data.skills]]) {
    if (!value) continue;
    ensureSpace(36);
    addSection(heading);
    addWrapped(value);
  }
  for (const { heading, entries } of data.sections) {
    if (!entries.length) continue;
    ensureSpace(82);
    addSection(heading);
    for (const { title, meta, body, bullets } of entries) {
      ensureSpace(58);
      if (title) addWrapped(title, { bold: true, gap: 14 });
      if (meta) addWrapped(meta, { size: 10, gap: 13 });
      if (body) addWrapped(body);
      for (const bullet of bullets || []) addWrapped("- " + bullet, { indent: 12 });
      y -= 6;
    }
  }
  return createPdf(pages);
};

form.addEventListener("click", onEntryAction);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", () => {
  showingExample = false;
  render();
});
exampleButton.addEventListener("click", () => {
  showingExample = !showingExample;
  render();
});
downloadButton.addEventListener("click", () => {
  if (!field("name") || showingExample || requiresPrint()) return;
  downloadPdf("jobhunter-classic-resume.pdf", buildResumePdf());
});
printButton.addEventListener("click", () => {
  if (!field("name") || showingExample || !requiresPrint()) return;
  const url = URL.createObjectURL(new Blob([resumeDocument(readResume(), true)], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});
for (const group of groups.values()) {
  buttonFor(group, "add").disabled = false;
  refreshGroup(group);
}
exampleButton.disabled = false;
render();
