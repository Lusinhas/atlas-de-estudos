const names: Record<string, string> = {
  busca: "search",
  instituicoes: "institutions",
  bancas: "boards",
  anos: "years",
  fases: "phases",
  dificuldades: "difficulties",
  tipos: "kinds",
  areas: "areas",
  assuntos: "subjects",
  assunto: "subject",
  comResolucao: "hasSolution",
  ordem: "sort",
  pagina: "page",
};

export function parameters(url: URL, size = 18) {
  const query = new URLSearchParams({ pageSize: String(size) });

  for (const [name, value] of url.searchParams) {
    const key = names[name] ?? name;

    if (value && Object.values(names).includes(key)) {
      query.append(key, translate(key, value));
    }
  }

  return query;
}

function translate(key: string, value: string) {
  if (key === "sort") {
    return (
      (
        { antigas: "oldest", dificuldade: "difficulty", recentes: "newest" } as Record<
          string,
          string
        >
      )[value] ?? value
    );
  }

  return key === "hasSolution" && value === "1" ? "true" : value;
}

export function matches(pathname: string) {
  return (
    /^\/questoes(?:\/[^/]+)?$/.test(pathname) ||
    /^\/provas(?:\/[^/]+\/\d{4})?$/.test(pathname) ||
    pathname === "/simulados" ||
    /^\/redacoes(?:\/(?!atividades$)[^/]+|\/(?:modelos|repertorios)\/[^/]+)?$/.test(
      pathname,
    ) ||
    pathname === "/redacoes/atividades/convocacao-comunitaria"
  );
}
