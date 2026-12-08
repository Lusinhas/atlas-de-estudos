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
  /^\/(?:aulas|treinos|questoes|provas|redacoes|simulados|busca|caderno|sincronizar)(?:\/|$)/;
const visible = new Set([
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
  const path = url.searchParams.get("next") ?? "";

  if (!path.startsWith("/") || /^\/\/|\\|%2f|%5c/i.test(path)) {
    return "/conta";
  }

  const target = new URL(path, url);

  return target.origin === url.origin ? (studyReturn(target) ?? "/conta") : "/conta";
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
