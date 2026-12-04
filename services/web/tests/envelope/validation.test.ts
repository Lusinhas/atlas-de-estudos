import { expect, test } from "bun:test";
import { archiveSelection } from "../../src/pages/editor/archives/envelope";
import { zip } from "./index";

const first = new File(["um"], "atlas-00001-exams.tar.gz");
const signal = new AbortController().signal;

test("invalid entry names, repeated numbers and mixed formats fail during selection", async () => {
  for (const other of [
    first.name,
    "atlas-00001-questions.tar.gz",
    "atlas-1-exams.tar.gz",
    "atlas-00003-unregistered.tar.gz",
    "../atlas-00002-exams.tar.gz",
    "pasta/atlas-00002-exams.tar.gz",
    "manifest.json",
  ]) {
    const bundle = await zip([first, new File(["dois"], other)]);
    await expect(archiveSelection([bundle], signal)).rejects.toThrow();
  }
});

test("truncated files and contradictory local offsets, sizes, names or CRCs fail", async () => {
  const bundle = await zip([first]);
  const raw = await bundle.arrayBuffer();
  const directory = 30 + first.name.length + first.size;

  for (const change of [
    (view: DataView) => view.setUint8(30, 120),
    (view: DataView) => view.setUint32(14, 0, true),
    (view: DataView) => view.setUint32(18, 30, true),
    (view: DataView) => view.setUint32(directory + 42, 5000, true),
    (view: DataView) => view.setUint16(directory + 10, 8, true),
    (view: DataView) => view.setUint16(28, 50, true),
  ]) {
    const data = raw.slice(0);
    change(new DataView(data));
    const file = new File([data], "erro.zip");
    await expect(archiveSelection([file], signal)).rejects.toThrow();
  }

  const short = new File([bundle.slice(0, -1)], "incompleto.zip");
  await expect(archiveSelection([short], signal)).rejects.toThrow();
});

test("directory and encoded name limits are checked before reading member data", async () => {
  const raw = await (await zip([first])).arrayBuffer();
  new DataView(raw).setUint32(raw.byteLength - 22 + 12, 32 * 1024 * 1024 + 1, true);
  const oversized = new File([raw], "indice.zip");
  await expect(archiveSelection([oversized], signal)).rejects.toThrow("32 MiB");

  const long = await zip([new File(["a"], "x".repeat(516))]);
  await expect(archiveSelection([long], signal)).rejects.toThrow("longo demais");
});
