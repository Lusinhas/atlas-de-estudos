export class Tuples {
  private readonly rows: string[] = [];
  private readonly overhead: number;
  private bytes = 0;

  constructor(
    private readonly prefix: string,
    private readonly suffix: string,
    private readonly output: string[],
  ) {
    this.overhead = Buffer.byteLength(prefix + suffix);
  }

  add(tuple: string) {
    const size = Buffer.byteLength(tuple);

    if (size + this.overhead > 100_000) {
      throw new Error("Registro da edição excede o limite de 100 kB do D1.");
    }

    if (this.rows.length >= 200 || this.overhead + this.bytes + size + 1 > 100_000) {
      this.flush();
    }

    this.rows.push(tuple);
    this.bytes += size + 1;
  }

  flush() {
    if (this.rows.length) {
      this.output.push(this.prefix + this.rows.join(",") + this.suffix);
      this.rows.length = 0;
      this.bytes = 0;
    }
  }
}
