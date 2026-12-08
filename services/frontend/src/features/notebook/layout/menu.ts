import type { SettingsMenu } from "~/ui/settings";

const menu: SettingsMenu = {
  label: "Seu caderno",
  placeholder: "Buscar no caderno",
  groups: [
    {
      label: "Estudo",
      links: [
        {
          href: "/caderno",
          label: "Meu caderno",
          icon: "notebook",
          keywords: "visão geral registros anotações respostas aulas rascunhos",
        },
        {
          href: "/caderno/revisao",
          label: "Revisão espaçada",
          icon: "calendar",
          keywords: "retomadas hoje calendário",
        },
        {
          href: "/caderno/erros",
          label: "Caderno de erros",
          icon: "flag",
          keywords: "erros causas praticar",
        },
      ],
    },
    {
      label: "Aparelho e conta",
      links: [
        {
          href: "/caderno/sem-rede",
          label: "Estudar sem rede",
          icon: "download",
          keywords: "offline baixar aula",
        },
        {
          href: "/caderno/sincronizacao",
          label: "Sincronização",
          icon: "sync",
          keywords: "sincronizar estado aparelhos conta",
        },
        {
          href: "/caderno/sincronizacao#apagar",
          label: "Apagar meu caderno",
          icon: "trash",
          keywords: "excluir remover dados",
        },
      ],
    },
  ],
};

export function notebookMenu(_path: string, student?: { id?: string }) {
  return student?.id ? menu : undefined;
}
