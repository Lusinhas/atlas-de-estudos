export class GzipCheck {
  private readonly input: WritableStreamDefaultWriter<BufferSource>;
  private readonly drained: Promise<unknown>;

  constructor(limit: number) {
    const stream = new DecompressionStream("gzip");
    let unpacked = 0;

    this.input = stream.writable.getWriter();
    this.drained = stream.readable
      .pipeTo(
        new WritableStream({
          write(chunk) {
            unpacked += chunk.byteLength;

            if (unpacked > limit) {
              throw new Error("O volume descompactado excede o tamanho previsto.");
            }
          },
          close() {
            if (unpacked !== limit) {
              throw new Error(
                "O tamanho descompactado difere do previsto para o volume.",
              );
            }
          },
        }),
      )
      .then(
        () => null,
        (error: unknown) => error,
      );
  }

  async write(chunk: Uint8Array) {
    await this.input.write(chunk as Uint8Array<ArrayBuffer>);
  }

  async finish() {
    await this.input.close();
    const error = await this.drained;

    if (error) {
      throw error;
    }
  }
}
