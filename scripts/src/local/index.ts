import { configFor, wrangler } from "../workers";
import { provision } from "./account";
import { location } from "./config";
import { startLocal } from "./host";

export { startLocal } from "./host";

export async function runLocal(command: "serve" | "admin" | "migrate", args: string[]) {
  if (args.length) {
    throw new Error(
      "Configure STATE, PORT, ATLAS_ADMIN_EMAIL e ATLAS_ADMIN_USER pelo ambiente.",
    );
  }

  if (command === "migrate") {
    const { path } = await configFor("backend");
    return wrangler([
      "d1",
      "migrations",
      "apply",
      "DB",
      "--config",
      path,
      "--local",
      "--persist-to",
      location().state,
    ]);
  }

  if (command === "admin") {
    return provision();
  }

  const host = await startLocal();
  const address = await host.ready;
  console.log(`Atlas em ${address.origin}`);

  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => void host.dispose());
  }
}
