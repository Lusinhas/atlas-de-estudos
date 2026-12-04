import { join } from "node:path";
import { absent, atomic } from "../../archive/cache";
import type { Picture } from "../images";
import { digest, valid } from "./media";

type Saved = [region: string, picture: Picture];
interface Receipt {
  book: string;
  run: string;
  paper: string;
  reader: string;
  entries: Saved[];
}

export async function readReceipt(
  directory: string,
  name: string,
  paper: string,
  reader: string,
): Promise<Receipt | undefined> {
  if (!/^[a-f0-9]{64}\.json$/u.test(name)) {
    return;
  }

  try {
    const bytes = await Bun.file(join(directory, name)).bytes();

    if (digest(bytes) !== name.slice(0, 64)) {
      return;
    }

    const row = JSON.parse(new TextDecoder().decode(bytes));

    if (
      typeof row?.book === "string" &&
      typeof row.run === "string" &&
      /^[\w-]+$/u.test(row.book) &&
      /^run-[\w-]+$/u.test(row.run) &&
      row.paper === paper &&
      row.reader === reader &&
      Array.isArray(row.entries) &&
      row.entries.every(
        (entry: unknown) =>
          Array.isArray(entry) && typeof entry[0] === "string" && valid(entry[1]),
      )
    ) {
      return row;
    }
  } catch (error) {
    if (!absent(error) && !(error instanceof SyntaxError)) {
      throw error;
    }
  }
}
export async function writeReceipt(directory: string, receipt: Receipt) {
  const data = JSON.stringify(receipt);
  await atomic(join(directory, `${digest(data)}.json`), data);
}
