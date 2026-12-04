export function executable(): string {
  const binary = Bun.which("tesseract");

  if (!binary) {
    throw new Error("O OCR solicitado precisa de Tesseract e dos idiomas instalados.");
  }

  return binary;
}

export async function read(
  binary: string,
  data: Uint8Array,
  languages: string,
  options: string[],
): Promise<string> {
  const task = Bun.spawn([binary, "stdin", "stdout", "-l", languages, ...options], {
    stdin: new Blob([new Uint8Array(data)]),
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, OMP_THREAD_LIMIT: "1" },
  });
  const [code, output, error] = await Promise.all([
    task.exited,
    new Response(task.stdout).text(),
    new Response(task.stderr).text(),
  ]);

  if (code) {
    throw new Error(error.trim());
  }

  return output;
}
