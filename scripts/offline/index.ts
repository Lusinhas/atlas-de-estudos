import { resolve } from "node:path";
import { compileReader } from "./reader";

if (import.meta.main) {
  const target = process.argv[2];

  if (!target) {
    throw new Error("Informe o diretório de saída do leitor sem rede.");
  }

  const web = resolve(import.meta.dir, "../../services/web");
  const result = await compileReader(web, resolve(target));
  console.log(JSON.stringify(result));
}
