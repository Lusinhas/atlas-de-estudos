import { NoticeCache } from "../../notices/cache";
import { notices } from "./archive";
import { batch, lockSource, sources } from "./sources";

const version = "5.36.0";
const pins = {
  bundle: "b164c5a22535e40dae08c00271674a67e437ec195098c55fcedf8ffac7ac3c88",
  inventory: "e6897fed1fc0bdfaea6f00b34e46941006d556848ec2165968f84d25f8bd9579",
};

export async function swaggerNotices(
  installed: string,
  bundle: Bun.BunFile,
  log: Bun.BunFile,
) {
  const [digest, inventory] = await Promise.all([sha256(bundle), sha256(log)]);
  if (installed !== version || digest !== pins.bundle || inventory !== pins.inventory) {
    throw new Error(
      "Atualize o inventário e as fontes de avisos para a versão do Swagger UI.",
    );
  }

  const cache = new NoticeCache();
  const packages = await sources(cache, await log.text());
  const texts = await batch(packages, (pkg) => notices(cache, pkg));
  const groups = new Map<string, string[]>();

  for (const [index, { name, version }] of packages.entries()) {
    for (const [source, content] of texts[index]) {
      const text = content.trim();
      const labels = groups.get(text) ?? [];
      labels.push(`${name}@${version} — ${source}`);
      groups.set(text, labels);
    }
  }

  const output = [
    `swagger-ui-dist@${installed}`,
    `SHA-256 swagger-ui-bundle.js: ${digest}`,
    "",
    "Avisos dos componentes da distribuição Swagger UI",
    "",
    "O inventário distribuído e o lockfile da revisão oficial identificam os componentes.",
    lockSource,
    "",
    "Os avisos vêm dos pacotes npm. Declarações de README ou manifesto sem o texto",
    "integral da licença são acompanhadas pelos termos oficiais aplicáveis.",
  ];

  for (const [text, labels] of groups) {
    output.push("", ...labels.sort(), "", text);
  }

  return `${output.join("\n")}\n`;
}

async function sha256(file: Bun.BunFile) {
  return new Bun.CryptoHasher("sha256").update(await file.arrayBuffer()).digest("hex");
}
