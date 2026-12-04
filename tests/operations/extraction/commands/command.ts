import { expect } from "bun:test";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { booklets } from "../documents";

export class Extraction {
  constructor(readonly path: string) {}

  static async create() {
    const root = await mkdtemp(join(tmpdir(), "atlas-extract-"));
    const job = new Extraction(root);

    try {
      await booklets(root);

      return job;
    } catch (cause) {
      await job[Symbol.asyncDispose]();
      throw cause;
    }
  }

  async run() {
    const command = Bun.spawn({
      cmd: [
        process.execPath,
        "run",
        "extract:questions",
        "--batch",
        join(this.path, "lote.json"),
        "--out",
        this.path,
        "--jobs",
        "1",
      ],
      stdout: "pipe",
      stderr: "pipe",
    });
    const [exit, error] = await Promise.all([
      command.exited,
      new Response(command.stderr).text(),
      new Response(command.stdout).text(),
    ]);
    expect(exit, error).toBe(0);

    return Bun.file(join(this.path, "batch.json")).json();
  }

  async result(id: string) {
    const directory = join(this.path, id);
    const latest = await Bun.file(join(directory, "latest.json")).json();
    const contents = await Bun.file(
      join(directory, latest.directory, "questions.ndjson"),
    ).text();

    return contents
      .trim()
      .split("\n")
      .map((row) => JSON.parse(row));
  }

  async generations(id: string) {
    return (await readdir(join(this.path, id))).filter((name) =>
      name.startsWith("run-"),
    );
  }

  async [Symbol.asyncDispose]() {
    await rm(this.path, { recursive: true, force: true });
  }
}
