import type { Site } from "~/ui/brand";

export const titles: Record<string, string> = {
  entrar: "Entrar",
  recuperar: "Recuperar senha",
  redefinir: "Redefinir senha",
  cadastro: "Criar conta de estudante",
  "confira-email": "Confira seu e-mail",
  conta: "Perfil",
  "conta/seguranca": "Segurança",
  "conta/aparencia": "Aparência",
  "conta/caderno": "Caderno",
  verificar: "Verificar e-mail",
};

export function screenTitle(screen: string, site: Site) {
  return screen === "entrar" ? `Entrar no ${site.shortName}` : titles[screen];
}

export function entryLead(site: Site) {
  return `Use o e-mail e a senha da sua conta do ${site.shortName}.`;
}

export function accountScreen(url: URL, authenticated: boolean) {
  const route =
    url.pathname === "/" ? url.searchParams.get("conta") : url.pathname.slice(1);
  const name = route === "verificar-email" ? "verificar" : route;
  const settings = !!name && (name === "conta" || name.startsWith("conta/"));

  return name && Object.hasOwn(titles, name) && (!settings || authenticated)
    ? name
    : "entrar";
}

export function settingsScreen(screen: string) {
  return screen === "conta" || screen.startsWith("conta/");
}
