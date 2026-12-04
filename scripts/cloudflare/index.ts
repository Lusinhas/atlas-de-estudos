import { command } from "./command";

export { configure } from "./config";

if (import.meta.main) {
  await command(process.argv.slice(2));
}
