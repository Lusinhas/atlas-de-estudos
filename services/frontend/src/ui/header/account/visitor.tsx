import { useSite } from "~/ui/brand";
import { Avatar } from "./avatar";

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
