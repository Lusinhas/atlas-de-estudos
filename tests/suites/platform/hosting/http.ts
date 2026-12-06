import { createInterface } from "node:readline";
import { startLocal } from "@scripts/local/host";
import { localKey } from "@scripts/local/key";

import { editor, question } from "~/platform/fixtures";
import { recovery } from "~/platform/fixtures/recovery";
import { students } from "~/platform/fixtures/students";
import { startMailHost } from "~/platform/mail";
import { fixture } from "./index";

const commands = createInterface({ input: process.stdin });
const input = commands[Symbol.asyncIterator]();

try {
  if (process.stdout.isTTY || (await input.next()).value !== "start") {
    throw new Error("Inicie a fixture pelo teste HTTP em Rust.");
  }

  const restricted = Bun.env.ATLAS_TEST_RESTRICTED === "1";
  const storedOpen = Bun.env.ATLAS_TEST_STORED_OPEN === "1";
  const verifyEmail = Bun.env.ATLAS_TEST_VERIFY_EMAIL === "1";
  const recoveryMode = Bun.env.ATLAS_TEST_PASSWORD_RESET;
  const webOrigin =
    recoveryMode === "enabled" ? "https://recovery.example.invalid" : undefined;
  let recoveryKey: string | undefined;
  const server = await fixture(0, true, restricted && !storedOpen, async (options) => {
    if (recoveryMode === "enabled" || recoveryMode === "disabled") {
      recoveryKey = await localKey(options.state);
    }

    return webOrigin ? startMailHost(options, webOrigin) : startLocal(options);
  });

  try {
    const { origin, password } = server;
    const db = await server.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(
        `INSERT INTO admin_audit_log
         (id, action, resource_type, resource_id, metadata, created_at)
         VALUES ('synthetic-audit-event', 'legacy', 'session', ?, '{}', '2025-01-01')`,
      )
      .bind("synthetic-legacy-session-id")
      .run();
    const student = restricted ? await students(server.host, verifyEmail) : undefined;
    if (verifyEmail && Bun.env.ATLAS_STUDENT_REGISTRATION_OPEN === "1") {
      await db
        .prepare("UPDATE student_settings SET registration_open=0 WHERE id=1")
        .run();
    }

    if (storedOpen && verifyEmail && student) {
      await db
        .prepare("UPDATE student_users SET role='admin',email_verified=0 WHERE email=?")
        .bind(student.publisher)
        .run();
    }

    const reset =
      student && recoveryKey
        ? await recovery(server.host, student.email, recoveryKey)
        : undefined;
    const frame = JSON.stringify({
      origin,
      webOrigin,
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
