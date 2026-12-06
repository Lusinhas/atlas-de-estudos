export async function wrangler(args: string[]) {
  const tool = new URL("../../node_modules/wrangler/bin/wrangler.js", import.meta.url);

  const child = Bun.spawn([process.execPath, Bun.fileURLToPath(tool), ...args], {
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  });

  if (await child.exited) {
    throw new Error("O Wrangler interrompeu a operação. Consulte a saída acima.");
  }
}
