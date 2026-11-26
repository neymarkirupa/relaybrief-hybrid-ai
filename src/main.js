import "../styles.css";
import { createHandoff, isFirebaseAIReady, missingFirebaseConfig } from "./firebase-ai.js";
import { buildBriefPrompt, MAX_NOTE_CHARS } from "./prompts.js";

const elements = {
  form: document.querySelector("#handoff-form"),
  notes: document.querySelector("#shift-notes"),
  charCount: document.querySelector("#char-count"),
  allowCloud: document.querySelector("#allow-cloud"),
  makeBrief: document.querySelector("#make-brief"),
  buttonLabel: document.querySelector("#button-label"),
  clearNotes: document.querySelector("#clear-notes"),
  loadExample: document.querySelector("#load-example"),
  status: document.querySelector("#status-message"),
  source: document.querySelector("#source-pill"),
  emptyBrief: document.querySelector("#brief-empty"),
  output: document.querySelector("#brief-output"),
  briefFooter: document.querySelector("#brief-footer"),
  copyBrief: document.querySelector("#copy-brief"),
  setupNotice: document.querySelector("#setup-notice")
};

const exampleNote = "The community pantry delivery arrived at 4:15. Dry goods are sorted; the next delivery is expected Friday morning. Two boxes of tea were set aside for the evening table. The sign-up sheet still needs a count before close. The storage-room light flickers near the back shelf. Ask the coordinator whether the extra folding tables are needed for Saturday.";
let currentBrief = "";

function setStatus(message, kind = "") {
  elements.status.textContent = message;
  elements.status.dataset.kind = kind;
}

function setInferenceSource(source) {
  const label = source === "ON_DEVICE"
    ? "ON DEVICE"
    : source === "IN_CLOUD"
      ? "CLOUD FALLBACK"
      : "SOURCE UNKNOWN";
  elements.source.innerHTML = "<span></span>";
  elements.source.append(document.createTextNode(` ${label}`));
  elements.source.dataset.source = source ?? "UNKNOWN";
}

function setGenerating(isGenerating) {
  elements.makeBrief.disabled = isGenerating || !isFirebaseAIReady();
  elements.buttonLabel.textContent = isGenerating
    ? "Creating your brief…"
    : isFirebaseAIReady()
      ? "Create handoff brief"
      : "Check Firebase setup";
  elements.notes.readOnly = isGenerating;
}

function updateCharacterCount() {
  const remaining = MAX_NOTE_CHARS - elements.notes.value.length;
  elements.charCount.textContent = `${elements.notes.value.length.toLocaleString()} / ${MAX_NOTE_CHARS.toLocaleString()}`;
  elements.charCount.classList.toggle("counter-warning", remaining < 150);
}

function displayBrief(text) {
  currentBrief = text;
  elements.output.textContent = text;
  elements.output.hidden = false;
  elements.emptyBrief.hidden = true;
  elements.briefFooter.hidden = false;
}

function clearBrief() {
  currentBrief = "";
  elements.output.textContent = "";
  elements.output.hidden = true;
  elements.emptyBrief.hidden = false;
  elements.briefFooter.hidden = true;
  elements.source.dataset.source = "";
  elements.source.innerHTML = "<span></span> WAITING";
}

function errorMessage(error) {
  if (error instanceof Error && error.message) return error.message;
  return "The handoff could not be created. Check your connection and Firebase setup, then try again.";
}

if (!isFirebaseAIReady()) {
  elements.setupNotice.hidden = false;
  setStatus(`Missing Firebase settings: ${missingFirebaseConfig.join(", ")}. Add them locally or configure the GitHub Pages build.`, "warning");
} else {
  elements.makeBrief.disabled = false;
  elements.buttonLabel.textContent = "Create handoff brief";
  setStatus("Firebase AI Logic is ready. Choose on-device-only or allow cloud fallback.", "ready");
}

elements.notes.addEventListener("input", updateCharacterCount);

elements.allowCloud.addEventListener("change", () => {
  setStatus(elements.allowCloud.checked
    ? "Hybrid mode: prefer on-device; if unavailable, your note may be sent to Google-hosted Gemini."
    : "On-device-only mode: the note will not be sent to the cloud. Chrome desktop model support is required.", "ready");
});

elements.loadExample.addEventListener("click", () => {
  elements.notes.value = exampleNote;
  updateCharacterCount();
  elements.notes.focus();
  setStatus("Sample loaded. It contains fictional, non-sensitive details.", "ready");
});

elements.clearNotes.addEventListener("click", () => {
  elements.notes.value = "";
  updateCharacterCount();
  clearBrief();
  setStatus("Notes and handoff cleared from this tab.", "ready");
  elements.notes.focus();
});

elements.copyBrief.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(currentBrief);
    setStatus("Handoff copied to your clipboard.", "ready");
  } catch (error) {
    setStatus(`Could not copy the handoff: ${errorMessage(error)}`, "error");
  }
});

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearBrief();
  setStatus("Preparing the on-device model…");
  setInferenceSource("UNKNOWN");

  let prompt;
  try {
    prompt = buildBriefPrompt(elements.notes.value);
  } catch (error) {
    setStatus(errorMessage(error), "error");
    elements.notes.focus();
    return;
  }

  setGenerating(true);
  try {
    const result = await createHandoff(prompt, elements.allowCloud.checked, (progress) => {
      setStatus(`Downloading the on-device model: ${Math.round(progress * 100)}%.`);
    });
    displayBrief(result.text);
    setInferenceSource(result.source);
    if (result.deviceInitializationError && result.source === "IN_CLOUD") {
      setStatus("The on-device model was unavailable; Firebase AI Logic used the cloud fallback you allowed.", "ready");
    } else if (result.source === "IN_CLOUD") {
      setStatus("Created with Google-hosted Gemini. Review the brief before sharing.", "ready");
    } else if (result.source === "ON_DEVICE") {
      setStatus("Created on this device. Your note was not sent to the cloud.", "ready");
    } else {
      setStatus("Created a brief, but Firebase did not report the inference source. Review before sharing.", "warning");
    }
  } catch (error) {
    setStatus(errorMessage(error), "error");
  } finally {
    setGenerating(false);
  }
});

updateCharacterCount();
