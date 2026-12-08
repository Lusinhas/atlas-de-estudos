import { MotionToggle, ThemeChoice } from "~/ui/appearance";
import { Icon } from "~/ui/elements";
import { Avatar, MenuLink, Visitor } from "./foot";

export interface Viewer {
  signedIn: boolean;
  name?: string;
  staff: boolean;
  editorial: boolean;
  restricted: boolean;
  registration: boolean;
}

export function AccountRow({ viewer, path }: { viewer: Viewer; path: string }) {
  if (!viewer.signedIn) {
    return <Visitor registration={viewer.registration} />;
  }

  const name = viewer.name || "Minha conta";

  return (
    <div className="side-account">
      <button
        type="button"
        className="side-user"
        popoverTarget="menu-conta"
        aria-label={`Menu da conta de ${name}`}
        data-tip={name}
      >
        <Avatar name={viewer.name} />
        <span className="side-name">{name}</span>
      </button>
      <a
        className="side-gear"
        href="/conta"
        aria-label="Configurações da conta"
        aria-current={path === "/conta" ? "page" : undefined}
        data-tip="Configurações da conta"
      >
        <Icon name="settings" size={16} />
      </a>
      <AccountMenu viewer={viewer} name={name} path={path} />
    </div>
  );
}

function AccountMenu({
  viewer,
  name,
  path,
}: {
  viewer: Viewer;
  name: string;
  path: string;
}) {
  return (
    <div id="menu-conta" popover="auto" className="menu account-menu">
      <div className="account-head">
        <Avatar name={viewer.name} />
        <p>
          <strong>{name}</strong>
          <span>{viewer.staff ? "Equipe editorial" : "Estudante"}</span>
        </p>
      </div>
      <nav className="menu-group" aria-label="Conta">
        <MenuLink href="/conta" label="Minha conta" icon="account" path={path} />
        <ThemeChoice name="aparencia-conta" />
      </nav>
      <div className="menu-group">
        <MotionToggle row />
        <p className="menu-note" data-sync-status hidden />
      </div>
      {viewer.staff && (
        <div className="menu-group">
          <MenuLink href="/admin" label="Área editorial" icon="edit" path={path} />
        </div>
      )}
      <div className="menu-group">
        <a
          className="menu-item"
          href="/conta"
          data-signout={viewer.restricted ? "/?conta=entrar" : "/entrar"}
        >
          <Icon name="logout" size={16} />
          Sair
        </a>
      </div>
    </div>
  );
}
