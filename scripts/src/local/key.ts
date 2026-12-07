import { randomBytes, randomUUID } from "node:crypto";
import { link, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function localKey(state: string, file = "student-mfa.key") {
  const target = join(state, file);
  await mkdir(state, { recursive: true, mode: 0o700 });

  try {
    return await readKey(target);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  const draft = join(state, `.student-${randomUUID()}`);
  await writeFile(draft, randomBytes(32).toString("hex"), { mode: 0o600, flag: "wx" });
  try {
    await link(draft, target);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") {
      throw error;
    }
  } finally {
    await unlink(draft);
  }

  return readKey(target);
}

async function readKey(path: string) {
  const key = await readFile(path, "utf8");
  if (!/^[0-9a-f]{64}$/.test(key)) {
    throw new Error(`A chave local ${path} está danificada.`);
  }

  return key;
}
