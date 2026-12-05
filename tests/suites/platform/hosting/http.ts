import { createInterface } from "node:readline";

import { editor, question } from "~/platform/fixtures";
import { recovery } from "~/platform/fixtures/recovery";
import { students } from "~/platform/fixtures/students";
import { fixture } from "./index";

const commands = createInterface({ input: process.stdin });
const input = commands[Symbol.asyncIterator]();

try {
  if (process.stdout.isTTY || (await input.next()).value !== "start") {
    throw new Error("Inicie a fixture pelo teste HTTP em Rust.");
  }

  const restricted = Bun.env.ATLAS_TEST_RESTRICTED === "1";
  const server = await fixture(0, true, restricted);

  try {
    const { origin, password } = server;
    const student = restricted
      ? await students(server.host, Bun.env.ATLAS_TEST_VERIFY_EMAIL === "1")
      : undefined;
    const reset =
      student && Bun.env.ATLAS_TEST_PASSWORD_RESET === "1"
        ? await recovery(server.host, student.email)
        : undefined;
    const frame = JSON.stringify({
      origin,
      password,
      editor,
      question,
      student,
      reset,
    });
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
