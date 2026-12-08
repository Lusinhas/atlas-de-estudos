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

const legacy: Record<Step, string> = {
  entrar: "/?conta=entrar",
  cadastro: "/?conta=cadastro",
  confirmacao: "/?conta=confira-email",
  recuperar: "/?conta=recuperar",
  equipe: "/admin",
};

export function legacyAddress(step: Step, next?: string) {
  const address = new URL(legacy[step], "http://atlas.invalid");

  if (next && step !== "equipe") {
    address.searchParams.set("next", next);
  }

  return address.pathname + address.search;
}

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

export function safeNext(value: string | null, origin: string) {
  if (!value || value.length > 300 || !/^\/[^/\\]/.test(value)) {
    return undefined;
  }

  if (/%2f|%5c|\\|\s/i.test(value) || [...value].some((char) => char < " ")) {
    return undefined;
  }

  const target = new URL(value, origin);

  return target.origin === origin ? target.pathname + target.search : undefined;
}

export function withStep(url: URL, step?: Step, next?: string) {
  const target = new URL(url);

  for (const name of [
    "acesso",
    "next",
    ...(target.pathname === "/" ? ["conta"] : []),
  ]) {
    target.searchParams.delete(name);
  }

  if (step) {
    target.searchParams.set("acesso", step);
  }

  if (step && next) {
    target.searchParams.set("next", next);
  }

  target.hash = "";

  return target;
}

export function arrival(url: URL, restricted: boolean) {
  const next = safeNext(url.searchParams.get("next"), url.origin);

  if (next) {
    return next;
  }

  if (restricted) {
    return "/";
  }

  const back = withStep(url);

  return back.pathname + back.search;
}
