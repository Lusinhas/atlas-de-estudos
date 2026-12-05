import { collection } from "../collections";
import { type Definition, EditorialInputError } from "../contracts";
import { countExisting, statement } from "../queries";
import { bindings } from "./bindings";

export async function editorialImport(
  db: D1Database,
  section: string,
  records: readonly unknown[],
  audit?: D1PreparedStatement,
): Promise<{ created: number; updated: number }> {
  const definition = collection(section);
  const { rows, keys } = bindings(definition, records);
  const count = db.prepare(countExisting(section, definition)).bind(keys);
  const batch = [count, ...writes(db, section, definition, rows)];

  if (audit) {
    batch.push(audit);
  }

  const [first] = await execute(db, batch);
  const updated = first?.results[0]?.updated;

  if (
    updated === undefined ||
    !Number.isSafeInteger(updated) ||
    updated < 0 ||
    updated > records.length
  ) {
    throw new Error("O D1 não retornou a contagem da importação.");
  }

  return { created: records.length - updated, updated };
}

function writes(
  db: D1Database,
  section: string,
  definition: Definition,
  rows: unknown[][],
): D1PreparedStatement[] {
  const size = Math.floor(100 / definition.fields.length);
  const writes: D1PreparedStatement[] = [];
  const full =
    rows.length > size ? db.prepare(statement(section, definition, size)) : null;

  for (let offset = 0; offset < rows.length; offset += size) {
    const group = rows.slice(offset, offset + size);
    const query =
      full && group.length === size
        ? full
        : db.prepare(statement(section, definition, group.length));

    writes.push(query.bind(...group.flat()));
  }

  return writes;
}

async function execute(db: D1Database, batch: D1PreparedStatement[]) {
  try {
    return await db.batch<{ updated: number }>(batch);
  } catch (error) {
    if (error instanceof Error && /constraint failed/iu.test(error.message)) {
      throw new EditorialInputError(
        "Identificador conflitante ou referência ausente.",
        {
          cause: error,
        },
      );
    }

    throw error;
  }
}
