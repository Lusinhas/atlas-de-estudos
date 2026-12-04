import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

export async function ask(label: string, hidden = false): Promise<string> {
  if (!process.stdin.isTTY) {
    throw new Error("Informe ADMIN_USERNAME e ADMIN_PASSWORD ou use --password-stdin.");
  }

  const silent = new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  });
  const reader = createInterface({
    input: process.stdin,
    output: hidden ? silent : process.stderr,
    terminal: true,
  });

  try {
    process.stderr.write(label);

    return await reader.question("");
  } finally {
    reader.close();

    if (hidden) {
      process.stderr.write("\n");
    }
  }
}

export async function readPassword(): Promise<string> {
  const value = await Bun.stdin.text();

  return value.replace(/\r?\n$/u, "");
}
