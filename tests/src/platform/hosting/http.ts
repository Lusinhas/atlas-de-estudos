import { createInterface } from "node:readline";

import { editor, question } from "~/platform/fixtures";
import { fixture } from "./index";

const commands = createInterface({ input: process.stdin });
const input = commands[Symbol.asyncIterator]();

try {
  if (process.stdout.isTTY || (await input.next()).value !== "start") {
    throw new Error("Inicie a fixture pelo teste HTTP em Rust.");
  }

  const server = await fixture();

  try {
    const { origin, password } = server;
    const frame = JSON.stringify({ origin, password, editor, question });
    await new Promise<void>((resolve, reject) => {
      process.stdout.write(`${frame}\n`, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
    await input.next();
  } finally {
    await server.close();
  }
} finally {
  commands.close();
}
