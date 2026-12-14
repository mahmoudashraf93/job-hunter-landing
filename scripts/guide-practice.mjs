// File selection is local. Read metadata only; never read or transmit contents.
export const describeFile = (file) => file
  ? `Selected: ${file.name}. Size: ${(file.size / 1_000_000).toFixed(2)} MB (${file.size.toLocaleString("en-US")} bytes). Compare it with the employer’s file requirements.`
  : "No file selected.";

export const enhanceFilePickers = (root) => {
  for (const practice of root.querySelectorAll("[data-file-practice]")) {
    const input = practice.querySelector("input[type=file]");
    const status = practice.querySelector("[data-file-status]");
    const clear = practice.querySelector("[data-file-clear]");
    if (!input || !status || !clear) continue;
    input.disabled = false;
    clear.hidden = false;
    const update = () => { status.textContent = describeFile(input.files?.[0]); };
    input.addEventListener("change", update);
    clear.addEventListener("click", () => {
      input.value = "";
      status.textContent = describeFile(null);
    });
    update();
  }
};

if (typeof document !== "undefined") enhanceFilePickers(document);

// Match the browser's maxlength convention (UTF-16 code units). Never truncate.
export const describeDraft = (text, limit) => {
  const words = text.match(/\S+/gu)?.length ?? 0;
  const counts = `${words} word${words === 1 ? "" : "s"} · ${text.length} character${text.length === 1 ? "" : "s"}`;
  if (!Number.isSafeInteger(limit) || limit < 1) return counts + " · Enter a positive whole number for the limit.";
  const remaining = limit - text.length;
  return counts + " · " + (remaining < 0 ? `${-remaining} over the limit` : `${remaining} remaining`);
};

export const enhanceDraftCounter = (card) => {
  const limit = card.querySelector("input");
  const draft = card.querySelector("textarea");
  const status = card.querySelector("[role=status]");
  const update = () => {
    const max = limit.valueAsNumber;
    status.textContent = describeDraft(draft.value, max);
    status.toggleAttribute("data-over", Number.isSafeInteger(max) && max > 0 && draft.value.length > max);
  };
  card.addEventListener("input", update);
  card.querySelector("button").addEventListener("click", () => {
    draft.value = "";
    update();
    draft.focus();
  });
  update();
  card.hidden = false;
};

if (typeof document !== "undefined") {
  for (const card of document.querySelectorAll("[data-draft-counter]")) enhanceDraftCounter(card);
}
