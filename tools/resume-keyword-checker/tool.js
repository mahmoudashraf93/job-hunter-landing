// Keep all pasted text local. No form submission, persistence or network calls.
const skip = new Set(("a an and are as at be been by can do for from has have in is it of on or our " +
  "the their these this to using we will with you your about also any all both into its must " +
  "new other per role team job position years year working work experience required preferred skills " +
  "ability requirements responsibilities strong knowledge looking who including such should able " +
  "that more than would join ideal candidate within across use").split(" "));

function words(text) {
  return text.normalize("NFKC").toLowerCase().match(/\.net\b|[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*(?:\+\+|#)?/gu) || [];
}

function compare(post, resume, custom) {
  const listing = words(post);
  const counts = new Map();
  for (const word of listing) {
    if (skip.has(word) || /^\d+$/.test(word) || (word.length === 1 && !["c", "r"].includes(word))) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  const requested = [...new Set(custom.split(/[,\n]/).map(s => words(s).join(" ")).filter(Boolean))];
  const terms = requested.length ? requested : [...counts.keys()].sort((a,b) => counts.get(b) - counts.get(a)).slice(0,24);
  const ad = " " + listing.join(" ") + " ";
  const cv = " " + words(resume).join(" ") + " ";
  const result = { found: [], review: [], outside: [] };
  for (const term of terms) {
    const phrase = " " + term + " ";
    if (!ad.includes(phrase)) result.outside.push(term);
    else if (cv.includes(phrase)) result.found.push(term);
    else result.review.push(term);
  }
  return result;
}

if (typeof document !== "undefined") {
  const el = id => document.getElementById(id);
  const inputs = ["post", "resume", "phrases"].map(el);
  const results = el("results");
  function invalidate() {
    results.hidden = true;
    for (const id of ["found", "review", "outside", "summary"]) el(id).replaceChildren();
    el("sample").disabled = inputs.some(field => field.value.trim());
  }
  function run() {
    const empty = inputs.slice(0, 2).find(field => !words(field.value).length);
    if (empty) {
      empty.setCustomValidity("Add some text here first.");
      empty.reportValidity();
      return;
    }
    const groups = compare(...inputs.map(field => field.value));
    for (const [key, terms] of Object.entries(groups)) {
      const list = el(key);
      list.parentElement.hidden = !terms.length;
      list.replaceChildren(...terms.map(term => {
        const item = document.createElement("li");
        item.textContent = term;
        return item;
      }));
    }
    const total = groups.found.length + groups.review.length;
    el("summary").textContent = total
      ? groups.found.length + " of " + total + (total === 1 ? " term from the posting" : " terms from the posting") + " found in your resume"
      : "Try a specific skill or phrase from the posting.";
    results.hidden = false;
    el("summary").focus();
  }
  for (const field of inputs) field.addEventListener("input", () => {
    field.setCustomValidity("");
    invalidate();
  });
  el("check").addEventListener("click", run);
  el("sample").addEventListener("click", () => {
    for (const field of inputs) field.setCustomValidity("");
    el("post").value = "Build weekly SQL reports and Excel dashboards. Explain customer retention trends to account managers.";
    el("resume").value = "Wrote SQL queries for weekly reports and built Excel dashboards to track repeat customers.";
    el("phrases").value = "SQL, Excel dashboards, customer retention, account managers";
    invalidate();
    run();
  });
  el("clear").addEventListener("click", () => {
    for (const field of inputs) {
      field.value = "";
      field.setCustomValidity("");
    }
    invalidate();
    el("post").focus();
  });
  window.addEventListener("pageshow", invalidate);
}
