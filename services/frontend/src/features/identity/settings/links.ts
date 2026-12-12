import type { SettingsGroup } from "~/ui/settings";

export const accountGroup: SettingsGroup = {
  label: "Conta",
  links: [
    {
      href: "/conta",
      label: "Perfil",
      icon: "user",
      keywords: "nome de usuário e-mail cargo sair",
    },
    {
      href: "/conta/seguranca",
      label: "Segurança",
      icon: "lock",
      keywords:
        "senha verificação duas etapas chave de acesso passkey autenticador recuperação",
    },
    {
      href: "/conta/aparencia",
      label: "Aparência",
      icon: "appearance",
      keywords: "tema claro escuro sistema animações",
    },
    {
      href: "/conta/caderno",
      label: "Caderno",
      icon: "notebook",
      keywords: "anotações apagar dados",
    },
  ],
};
