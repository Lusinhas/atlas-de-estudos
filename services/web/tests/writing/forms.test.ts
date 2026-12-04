import { expect, test } from "bun:test";

import { fields } from "../../src/pages/editor/records/fields";
import { formPayload, inputValue } from "../../src/pages/editor/records/payload";

import { lesson } from "./fixture";

test("opening a published lesson and saving untouched prose leaves it intact", () => {
  const item = lesson();
  const content = fields("lessons").find((field) => field.key === "content");

  if (!content) {
    throw new Error("A lesson must include an editable content field.");
  }

  const data = new FormData();
  data.set("content", inputValue(item, content));
  data.set("title", "A crônica do domingo");

  expect(formPayload("lessons", data, item)).toEqual({ title: "A crônica do domingo" });
});

test("editors can write with Markdown or remove a subtitle", () => {
  const data = new FormData();
  data.set("content", "## Abertura\n\nVoz do narrador.");
  data.set("subtitle", "");

  const payload = formPayload("lessons", data, lesson());

  expect(payload.subtitle).toBeNull();
  expect(payload.content).toEqual([
    { type: "heading", level: 2, text: "Abertura" },
    { type: "paragraph", role: "body", text: "Voz do narrador." },
  ]);
});

test("invalid numeric fields are rejected before making a request", () => {
  const data = new FormData();
  data.set("readingMinutes", "uma hora");

  expect(() => formPayload("lessons", data)).toThrow("número inteiro");
});
