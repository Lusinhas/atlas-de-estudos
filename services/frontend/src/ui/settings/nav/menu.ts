export interface SettingsLink {
  href: string;
  label: string;
  icon: string;
  keywords?: string;
}

export interface SettingsGroup {
  label?: string;
  links: SettingsLink[];
}

export interface SettingsAccount {
  name: string;
  role: string;
  links: SettingsLink[];
  signout: SettingsLink;
}

export interface SettingsMenu {
  label: string;
  placeholder?: string;
  back?: { href: string; label: string };
  groups: SettingsGroup[];
  account?: SettingsAccount;
}

interface StaffOptions {
  outside?: boolean;
}

const staffLink: SettingsLink = {
  href: "/admin/conta",
  label: "Conta editorial",
  icon: "key",
};
const areaLink: SettingsLink = {
  href: "/admin",
  label: "Área editorial",
  icon: "edit",
};

export function homeBack(name: string) {
  return { href: "/", label: `Voltar ao ${name}` };
}

export function staffAccount(
  name = "Conta editorial",
  { outside = false }: StaffOptions = {},
): SettingsAccount {
  return {
    name,
    role: "Área editorial",
    links: outside ? [staffLink, areaLink] : [staffLink],
    signout: { href: "/admin/conta", label: "Sair da área editorial", icon: "logout" },
  };
}

export function currentLink(menu: SettingsMenu, path: string) {
  const hrefs = menu.groups.flatMap(({ links }) => links.map(({ href }) => href));
  const matches = hrefs.filter(
    (href) => path === href || path.startsWith(`${href.replace(/\/$/, "")}/`),
  );

  return matches.sort((left, right) => right.length - left.length)[0];
}

export function matchLinks(menu: SettingsMenu, query: string): SettingsGroup[] {
  const wanted = fold(query);

  if (!wanted) {
    return menu.groups;
  }

  return menu.groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) =>
        fold(`${link.label} ${link.keywords ?? ""} ${group.label ?? ""}`).includes(
          wanted,
        ),
      ),
    }))
    .filter((group) => group.links.length > 0);
}

function fold(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
