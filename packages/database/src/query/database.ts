import { countTotal } from "./count";

export interface Query {
  readonly sql: string;
  readonly values: readonly unknown[];
}

export interface WindowQuery {
  readonly items: Query;
  readonly count: Query;
}

export class Database {
  constructor(private readonly db: D1Database) {}

  async all<T>(sql: string, values: readonly unknown[] = []): Promise<T[]> {
    const statement = this.prepare({ sql, values });
    const result = await statement.all<T>();

    return result.results;
  }

  first<T>(sql: string, values: readonly unknown[] = []): Promise<T | null> {
    return this.prepare({ sql, values }).first<T>();
  }

  async window<T>(query: WindowQuery): Promise<{ items: T[]; total: number }> {
    const statements = [this.prepare(query.items), this.prepare(query.count)];
    const [page, count] = await this.db.batch<T>(statements);

    if (!page) {
      throw new Error("O D1 retornou uma página incompleta.");
    }

    return { items: page.results, total: countTotal(count?.results) };
  }

  private prepare({ sql, values }: Query): D1PreparedStatement {
    const statement = this.db.prepare(sql);

    return values.length ? statement.bind(...values) : statement;
  }
}
