const screens: Record<string, string> = {
  "/entrar": "entrar",
  "/cadastro": "cadastro",
  "/verificar-email": "verificar",
  "/conta": "conta",
  "/conta/seguranca": "conta",
  "/conta/aparencia": "conta",
  "/conta/caderno": "conta",
};
const study =
  /^\/(?:aulas|treinos|questoes|provas|redacoes|simulados|busca|caderno|sincronizar|conta)(?:\/|$)/;
const staff = /^\/admin(?:\/|$)/;
const visible = new Set([
  "modo",
  "examId",
  "page",
  "pagina",
  "caderno",
  "etapa",
  "area",
  "anos",
  "instituicoes",
]);

export function identityPath(path: string) {
  return Object.hasOwn(screens, path);
}

const dialogs = new Set(["entrar", "cadastro"]);

export function homeEntry(url: URL) {
  const screen = screens[url.pathname];
  const entry = screen && screen !== "conta" ? screen : "entrar";
  const params = new URLSearchParams(
    dialogs.has(entry) ? { acesso: entry } : { conta: entry },
  );
  const target = studyReturn(url);

  if (target) {
    params.set("next", target);
  }

  return `/?${params}`;
}

export function destination(url: URL) {
  return returnPath(url.searchParams.get("next"), url.origin) ?? "/conta";
}

export function returnPath(value: string | null, origin: string, scope?: "staff") {
  if (!value || value.length > 300 || !/^\/[^/\\]/.test(value)) {
    return undefined;
  }

  if (/%2f|%5c|\\|\s/i.test(value) || [...value].some((char) => char < " ")) {
    return undefined;
  }

  const target = new URL(value, origin);

  if (target.origin !== origin) {
    return undefined;
  }

  return (
    (scope === "staff" && staff.test(target.pathname) && target.pathname) ||
    studyReturn(target) ||
    undefined
  );
}

function studyReturn(url: URL) {
  if (!study.test(url.pathname) || url.pathname.length > 300) {
    return null;
  }

  const query = new URLSearchParams();
  for (const [key, value] of url.searchParams) {
    if (visible.has(key) && /^[a-z0-9_.,-]{1,80}$/i.test(value)) {
      query.set(key, value);
    }
  }

  return url.pathname + (query.size ? `?${query}` : "");
}
