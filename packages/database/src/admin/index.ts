import { createAdmin } from "./command";

if (import.meta.main) {
  try {
    await createAdmin(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Falha ao criar a conta.");
    process.exitCode = 1;
  }
}
