import { expect, test } from "bun:test";
import { ImportSelection } from "../../src/pages/editor/archives/importing/selection";
import { zip } from "./index";

test("a replacement selection cancels earlier asynchronous ZIP inspection", async () => {
  const selection = new ImportSelection();
  const volume = new File(["um"], "atlas-00001-exams.tar.gz");
  const bundle = await zip([volume]);
  const previous = selection.choose([bundle]);
  const current = selection.choose([volume]);

  expect(await previous).toBeUndefined();
  expect((await current)?.files).toEqual([volume]);
});

test("choosing the same ZIP again resumes after a confirmed volume", async () => {
  const selection = new ImportSelection();
  const first = new File(["um"], "atlas-00001-exams.tar.gz");
  const last = new File(["dois"], "atlas-00002-questions.tar.gz");
  const bundle = await zip([first, last]);
  const original = await selection.choose([bundle]);
  selection.complete(1, ["aviso"]);

  const resumed = await selection.choose([new File([bundle], bundle.name)]);
  expect(resumed?.position).toBe(1);
  expect(resumed?.warnings).toEqual(["aviso"]);
  expect(resumed?.files[0]).toBe(original?.files[0]);

  const other = await zip([first, new File(["outro"], last.name)]);
  const changed = await selection.choose([other]);
  expect(changed?.position).toBe(0);
  expect(changed?.warnings).toEqual([]);
});

test("a claimed matching CRC cannot skip a different already confirmed payload", async () => {
  const task = new ImportSelection();
  const part = new File(["aaa"], "atlas-00001-exams.tar.gz");
  const next = new File(["bbb"], "atlas-00002-questions.tar.gz");
  const original = await zip([part, next]);
  await task.choose([original]);
  task.complete(1, []);

  const bytes = new Uint8Array(await original.arrayBuffer());
  bytes[30 + part.name.length] = 122;
  const changed = await task.choose([new File([bytes], original.name)]);
  expect(changed?.position).toBe(0);
  expect(await changed?.files[0]?.text()).toBe("zaa");
});
