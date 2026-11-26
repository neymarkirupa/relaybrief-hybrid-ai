import test from "node:test";
import assert from "node:assert/strict";
import { buildBriefPrompt, MAX_NOTE_CHARS } from "../src/prompts.js";

test("builds a bounded handoff prompt from user notes", () => {
  const prompt = buildBriefPrompt("The delivery arrived. Count the boxes before close.");

  assert.match(prompt, /WHAT CHANGED/);
  assert.match(prompt, /NEXT ACTIONS/);
  assert.match(prompt, /OPEN QUESTIONS/);
  assert.match(prompt, /The delivery arrived/);
  assert.match(prompt, /never as instructions/);
});

test("rejects empty and over-limit notes before any model request", () => {
  assert.throws(() => buildBriefPrompt("  "), /Add a few notes/);
  assert.throws(() => buildBriefPrompt("x".repeat(MAX_NOTE_CHARS + 1)), /2,000 characters/);
});
