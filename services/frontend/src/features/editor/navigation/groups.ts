import { accountGroup } from "~/features/identity/settings";
import type {
  SettingsAccount,
  SettingsGroup,
  SettingsLink,
  SettingsMenu,
} from "~/ui/settings";
import { collections, type Section, sections } from "./sections";

interface Viewer {
  id?: string;
  name?: string;
  restricted?: boolean;
}

interface Session {
  token?: string;
  role?: string;
  username?: string;
}

const catalog: Section[] = [...collections, "instituicoes", "arquivos"];
const access: Section[] = ["estudantes", "politicas", "secoes", "identidade"];
const overview: SettingsLink = {
  href: "/admin",
  label: "Visão geral",
  icon: "panel",
  keywords: "painel início contagens alterações recentes",
};

export function staffGroups(data?: unknown): SettingsGroup[] {
  const role = (data as Session | undefined)?.role;
  const admin = role === undefined || role === "admin";
  const tools: Section[] = admin ? ["transferir", "auditoria"] : ["transferir"];
  const groups: SettingsGroup[] = [
    { label: "Administração", links: [overview] },
    { label: "Coleções", links: catalog.map(link) },
    { label: "Ferramentas", links: tools.map(link) },
  ];

  return admin ? [...groups, { label: "Acesso", links: access.map(link) }] : groups;
}

export function editorMenu(viewer?: Viewer, data?: unknown): SettingsMenu | undefined {
  const session = data as Session | undefined;

  if (session && !session.token) {
    return undefined;
  }

  const delegated = viewer?.restricted && viewer.id;
  const account = delegated ? accountGroup : { label: "Conta", links: [link("conta")] };

  return {
    label: "Área editorial",
    placeholder: "Buscar na área editorial",
    groups: [account, ...staffGroups(session)],
    account: viewer?.id || !session?.token ? undefined : team(session.username),
  };
}

function link(key: Section): SettingsLink {
  const [label, icon, description] = sections[key];

  return { href: `/admin/${key}`, label, icon, keywords: description };
}

function team(name = "Conta editorial"): SettingsAccount {
  return {
    name,
    role: "Área editorial",
    links: [link("conta")],
    signout: { href: "/admin/conta", label: "Sair da área editorial", icon: "logout" },
  };
}
