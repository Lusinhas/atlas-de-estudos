import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";

export function Visitor({ registration }: { registration: boolean }) {
  const { shortName } = useSite();

  return (
    <div className="side-account side-visitor">
      <a
        className="side-user"
        href="/?conta=entrar"
        aria-label={`Entrar no ${shortName}`}
        data-tip="Entrar"
      >
        <Avatar />
        <span className="side-name">Entrar</span>
      </a>
      {registration && (
        <a className="side-join" href="/?conta=cadastro">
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
