import { loadRootEnv } from "../../environment";
import { createStatement } from "../account";
import { execute } from "./execute";
import { ask, readPassword } from "./input";
import { options } from "./options";

export async function createAdmin(args: string[]) {
  const config = options(args);

  if (config.help) {
    console.log(
      "admin:create [--local|--remote] [--database NOME] " +
        "[--username USUÁRIO] [--password-stdin]",
    );

    return;
  }

  loadRootEnv();
  const username =
    config.username ?? process.env.ADMIN_USERNAME ?? (await ask("Usuário: "));
  const password = config["password-stdin"]
    ? await readPassword()
    : (process.env.ADMIN_PASSWORD ?? (await ask("Senha: ", true)));
  const sql = await createStatement(username, password);

  execute(config.database, Boolean(config.local), sql);
  console.log("Administrador criado.");
}
