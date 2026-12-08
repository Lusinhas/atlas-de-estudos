import { accountGroup } from "~/features/identity/settings";
import type { SettingsGroup, SettingsLink, SettingsMenu } from "~/ui/settings";
import { collections, type Section, sections } from "./sections";

interface Viewer {
  id?: string;
  name?: string;
  restricted?: boolean;
}

const catalog: Section[] = [...collections, "instituicoes", "arquivos"];
const access: Section[] = ["estudantes", "politicas", "secoes"];
const overview: SettingsLink = {
  href: "/admin",
  label: "Visão geral",
  icon: "panel",
  keywords: "painel início contagens alterações recentes",
};

export function adminGroups(admin: boolean): SettingsGroup[] {
  const tools: Section[] = admin ? ["transferir", "auditoria"] : ["transferir"];
  const groups: SettingsGroup[] = [
    { label: "Administração", links: [overview] },
    { label: "Coleções", links: catalog.map(link) },
    { label: "Ferramentas", links: tools.map(link) },
  ];

  return admin ? [...groups, { label: "Acesso", links: access.map(link) }] : groups;
}

export function editorMenu(viewer?: Viewer): SettingsMenu {
  const delegated = viewer?.restricted && viewer.id;
  const account = delegated ? accountGroup : { label: "Conta", links: [link("conta")] };

  return {
    label: "Área editorial",
    context: (delegated && viewer.name) || "Equipe editorial",
    groups: [account, ...adminGroups(true)],
  };
}

function link(key: Section): SettingsLink {
  const [label, icon, description] = sections[key];

  return { href: `/admin/${key}`, label, icon, keywords: description };
}
