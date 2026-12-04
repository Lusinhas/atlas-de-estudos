import { dirname, join } from "node:path";

import { configure } from "./config";

export async function command([service, tool, ...args]: string[]) {
  if (!service) {
    configure("api");
    configure("web");

    return;
  }

  if (service !== "api" && service !== "web") {
    throw new Error("Escolha o serviço api ou web.");
  }

  if (service === "web" && args[0] === "dev") {
    configure("api");
  }

  const directory = dirname(configure(service));

  if (!tool) {
    return;
  }

  const binary =
    tool === "bun" ? process.execPath : join(directory, "node_modules/.bin", tool);
  const child = Bun.spawn([binary, ...args], {
    cwd: directory,
    stdio: ["inherit", "inherit", "inherit"],
  });

  process.exitCode = await child.exited;
}
