import { pages } from "~/features/notebook/layout";
import { ButtonLink, Icon, PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

type Props = { path: string; registration: boolean };

const invitation =
  "O caderno guarda suas anotações, respostas, revisões e rascunhos na sua conta, " +
  "em qualquer aparelho em que você entrar.";

export function Guest({ path, registration }: Props) {
  const title = pages[path]?.title ?? "Meu caderno";
  const trail = path === "/caderno" ? [] : [{ label: "Meu caderno", href: "/caderno" }];

  return (
    <>
      <Crumb trail={[...trail, { label: title }]} />
      <PageHeader cover="notebook" area="notebook" title={title} />
      <section className="sheet nb-invite" aria-labelledby="nb-invite-title">
        <div className="empty">
          <span className="empty-tile" aria-hidden="true">
            <Icon name="notebook" size={20} />
          </span>
          <h2 id="nb-invite-title">Entre para usar seu caderno</h2>
          <p>{invitation}</p>
          <Actions path={path} registration={registration} />
        </div>
      </section>
    </>
  );
}

function Actions({ path, registration }: Props) {
  const next = encodeURIComponent(path);

  return (
    <div className="empty-actions">
      <ButtonLink primary href={`/?acesso=entrar&next=${next}`}>
        <Icon name="login" size={16} />
        Entrar
      </ButtonLink>
      {registration && (
        <ButtonLink href={`/?acesso=cadastro&next=${next}`}>Criar conta</ButtonLink>
      )}
    </div>
  );
}
