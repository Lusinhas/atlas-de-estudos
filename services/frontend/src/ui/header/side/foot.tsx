import { Icon } from "~/ui/elements";

export function Visitor({ registration }: { registration: boolean }) {
  return (
    <div className="side-account side-visitor">
      <a className="button primary side-enter" href="/?conta=entrar" data-tip="Entrar">
        <Icon name="login" size={16} />
        <span className="side-label">Entrar</span>
      </a>
      {registration && (
        <a className="button quiet side-join" href="/?conta=cadastro">
          Criar conta
        </a>
      )}
    </div>
  );
}

export function MenuLink(props: {
  href: string;
  label: string;
  icon: string;
  path: string;
}) {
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

export function Avatar({ name }: { name?: string }) {
  return (
    <span className="side-avatar" aria-hidden="true">
      {name ? [...name][0]?.toUpperCase() : <Icon name="account" size={16} />}
    </span>
  );
}
