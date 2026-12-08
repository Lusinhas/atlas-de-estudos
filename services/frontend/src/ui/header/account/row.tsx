import { Icon } from "~/ui/elements";
import type { SettingsAccount, SettingsLink } from "~/ui/settings";
import { MenuLink, UserRow } from "./user";
import { Visitor } from "./visitor";

export interface Viewer {
  signedIn: boolean;
  name?: string;
  staff: boolean;
  editorial: boolean;
  restricted: boolean;
  registration: boolean;
  team?: SettingsAccount;
}

interface RowProps {
  viewer: Viewer;
  path: string;
}

const settings = { href: "/conta", label: "Configurações da conta", icon: "settings" };
const mine: SettingsLink[] = [
  { href: "/conta", label: "Minha conta", icon: "account" },
];

export function AccountRow({ viewer, path }: RowProps) {
  if (viewer.team) {
    return <Team account={viewer.team} path={path} />;
  }

  if (!viewer.signedIn) {
    return <Visitor registration={viewer.registration} />;
  }

  return <Student viewer={viewer} path={path} />;
}

function Student({ viewer, path }: RowProps) {
  const name = viewer.name || "Minha conta";
  const role = viewer.staff ? "Equipe editorial" : "Estudante";
  const person = { name, role, avatar: viewer.name };
  const signout = viewer.restricted ? "/?conta=entrar" : "/entrar";
  const note = <p className="menu-note" data-sync-status hidden />;

  return (
    <UserRow person={person} gear={settings} links={mine} path={path} note={note}>
      {viewer.staff && (
        <div className="menu-group">
          <MenuLink href="/admin" label="Área editorial" icon="edit" path={path} />
        </div>
      )}
      <div className="menu-group">
        <a className="menu-item" href="/conta" data-signout={signout}>
          <Icon name="logout" size={16} />
          Sair
        </a>
      </div>
    </UserRow>
  );
}

function Team({ account, path }: { account: SettingsAccount; path: string }) {
  const { name, role, links, signout } = account;

  return (
    <UserRow
      person={{ name, role, avatar: name }}
      gear={links[0]}
      links={links}
      path={path}
    >
      <div className="menu-group">
        <a className="menu-item" href={signout.href} data-team-signout="">
          <Icon name={signout.icon} size={16} />
          {signout.label}
        </a>
      </div>
    </UserRow>
  );
}
