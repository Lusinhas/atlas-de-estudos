export const titles: Record<string, string> = {
  entrar: "Entrar no Atlas",
  recuperar: "Recuperar senha",
  redefinir: "Redefinir senha",
  cadastro: "Criar conta de estudante",
  "confira-email": "Confira seu e-mail",
  conta: "Minha conta",
  verificar: "Verificar e-mail",
};

export function accountScreen(url: URL, authenticated: boolean) {
  const route =
    url.pathname === "/" ? url.searchParams.get("conta") : url.pathname.slice(1);
  const name = route === "verificar-email" ? "verificar" : route;

  return name && Object.hasOwn(titles, name) && (name !== "conta" || authenticated)
    ? name
    : "entrar";
}
