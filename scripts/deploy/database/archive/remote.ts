import { createHash, randomUUID } from "node:crypto";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { write } from "../../runtime";

export class RemoteFiles {
  readonly files: string[] = [];
  readonly sizes: number[] = [];
  statements = 0;
  private parts: string[] = [];
  private bytes = 0;
  private readonly guardSql: string;
  private readonly guardBytes: number;

  constructor(
    private readonly root?: string,
    private readonly limit = 16 * 1024 * 1024,
    private readonly consume?: (sql: string) => void,
    guards: string[] = [],
  ) {
    this.guardSql = guards.length ? `${guards.join("\n")}\n` : "";
    this.guardBytes = Buffer.byteLength(this.guardSql);

    if (this.guardBytes >= limit) {
      throw new Error("O inventário de mídias excede o limite do lote D1.");
    }
  }

  add(statements: Iterable<string>) {
    for (const statement of statements) {
      const size = Buffer.byteLength(statement) + 1;

      if (this.parts.length && this.guardBytes + this.bytes + size > this.limit) {
        this.flush();
      }

      this.parts.push(statement);
      this.bytes += size;
      this.statements++;
    }
  }

  flush() {
    if (!this.parts.length) {
      return;
    }

    const sql = `${this.guardSql}${this.parts.join("\n")}\n`;

    if (this.root) {
      const hash = createHash("sha256").update(sql).digest("hex");
      const path = join(this.root, "sql", `batch-${hash}.sql`);
      const temporary = `${path}.${randomUUID()}.tmp`;
      write(temporary, sql);
      renameSync(temporary, path);
      this.files.push(path);
    }

    this.consume?.(sql);
    this.sizes.push(this.guardBytes + this.bytes);
    this.parts = [];
    this.bytes = 0;
  }
}
