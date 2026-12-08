import { Appearance } from "~/ui/appearance";
import { Icon } from "~/ui/elements";
import { Visitor } from "./foot";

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
      <p className="account-sync" data-sync-status hidden />
      <nav aria-label="Conta">
        <MenuLink href="/conta" label="Minha conta" icon="account" path={path} />
        {viewer.staff && (
          <MenuLink href="/admin" label="Área editorial" icon="edit" path={path} />
        )}
      </nav>
      <hr />
      <Appearance name="aparencia-conta" />
      <hr />
      <a
        className="menu-item"
        href="/conta"
        data-signout={viewer.restricted ? "/?conta=entrar" : "/entrar"}
      >
        <Icon name="logout" size={16} />
        Sair
      </a>
    </div>
  );
}

function MenuLink(props: { href: string; label: string; icon: string; path: string }) {
  const current = props.path === props.href || props.path.startsWith(`${props.href}/`);

  return (
    <a
      className="menu-item"
      href={props.href}
      aria-current={current ? "page" : undefined}
    >
      <Icon name={props.icon} size={16} />
      {props.label}
    </a>
  );
}

function Avatar({ name }: { name?: string }) {
  return (
    <span className="side-avatar" aria-hidden="true">
      {name ? [...name][0]?.toUpperCase() : <Icon name="account" size={16} />}
    </span>
  );
}
