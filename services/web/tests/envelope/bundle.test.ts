import { expect, test } from "bun:test";
import { inspectArchiveSelection } from "@atlas/authoring";
import { archiveSelection } from "../../src/pages/editor/archives/envelope";
import { specimen } from "../batches";
import { zip } from "./index";

const signal = new AbortController().signal;
const guide = new File(["Guarde os volumes na ordem indicada."], "LEIA-ME.txt");

test("a stored bundle becomes ordered file slices with their original manifests", async () => {
  const first = await specimen(1, "exams", "revisao-1");
  const last = await specimen(2, "questions", "revisao-1");

  for (const descriptors of [false, true]) {
    const bundle = await zip([last, guide, first], descriptors);
    const parts = await archiveSelection([bundle], signal);

    expect(parts.map((file) => file.name)).toEqual([first.name, last.name]);
    expect(await parts[0]?.arrayBuffer()).toEqual(await first.arrayBuffer());
    expect(await parts[1]?.arrayBuffer()).toEqual(await last.arrayBuffer());
    expect(await inspectArchiveSelection(parts)).toEqual(parts);
  }
});

test("a manifest ZIP remains a single file, including explicit directory records", async () => {
  const files = [
    new File(["{}"], "manifest.json"),
    new File([], "content/"),
    new File(["[]"], "content/questions.json"),
  ];
  const legacy = await zip(files);

  expect((await archiveSelection([legacy], signal))[0]).toBe(legacy);
});

test("a bundle cannot bypass the existing verification of revisions", async () => {
  const first = await specimen(1, "exams", "revisao-1");
  const mixed = await specimen(2, "questions", "revisao-2");
  const parts = await archiveSelection([await zip([first, mixed])], signal);

  await expect(inspectArchiveSelection(parts)).rejects.toThrow("revisão");
});
