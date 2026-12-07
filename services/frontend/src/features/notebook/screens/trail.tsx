export function Trail({ path, title }: { path: string; title: string }) {
  const nested = path !== "/caderno";

  return (
    <nav className="crumb" aria-label="Caminho da página">
      <a href="/">Início</a>
      <span aria-hidden="true">/</span>
      {nested ? (
        <a href="/caderno">Meu caderno</a>
      ) : (
        <span aria-current="page">Meu caderno</span>
      )}
      {nested && <span aria-hidden="true">/</span>}
      {nested && <span aria-current="page">{title}</span>}
    </nav>
  );
}
