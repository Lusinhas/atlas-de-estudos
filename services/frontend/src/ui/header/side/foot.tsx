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
