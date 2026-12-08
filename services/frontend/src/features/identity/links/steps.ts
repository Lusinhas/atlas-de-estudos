export type Step = "entrar" | "cadastro" | "confirmacao" | "recuperar" | "equipe";

const steps: readonly string[] = [
  "entrar",
  "cadastro",
  "confirmacao",
  "recuperar",
  "equipe",
];
const paths: Record<string, Step> = { "/entrar": "entrar", "/cadastro": "cadastro" };
const entries: Record<string, Step> = {
  entrar: "entrar",
  cadastro: "cadastro",
  "confira-email": "confirmacao",
  recuperar: "recuperar",
};

export function isStep(value: string | null): value is Step {
  return value !== null && steps.includes(value);
}

export function linkStep(url: URL): Step | undefined {
  const asked = url.searchParams.get("acesso");

  return isStep(asked) ? asked : legacyStep(url);
}

export function legacyStep(url: URL): Step | undefined {
  const entry = url.searchParams.get("conta") ?? "";

  if (url.pathname === "/") {
    return Object.hasOwn(entries, entry) ? entries[entry] : undefined;
  }

  return paths[url.pathname];
}
