export const titles: Record<string, string> = {
  entrar: "Entrar no Atlas",
  recuperar: "Recuperar senha",
  redefinir: "Redefinir senha",
  cadastro: "Criar conta de estudante",
  "confira-email": "Confira seu e-mail",
  conta: "Minha conta",
  verificar: "Verificar e-mail",
};

export const scenes = {
  access: { flow: "Acesso do estudante", art: "/art/sections/home-write.png" },
  enrollment: { flow: "Cadastro", art: "/art/sections/student.png" },
  confirmation: { flow: "Confirmação de e-mail", art: "/art/sections/sync.png" },
  recovery: { flow: "Recuperação de senha", art: "/art/sections/notebook.png" },
};

export type Scene = keyof typeof scenes;

export function accountScreen(url: URL, authenticated: boolean) {
  const route =
    url.pathname === "/" ? url.searchParams.get("conta") : url.pathname.slice(1);
  const name = route === "verificar-email" ? "verificar" : route;

  return name && Object.hasOwn(titles, name) && (name !== "conta" || authenticated)
    ? name
    : "entrar";
}
