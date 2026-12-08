import { pages } from "~/features/notebook/layout";
import { ButtonLink, Icon, PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

type Props = { path: string; registration: boolean };

const invitation =
  "O caderno guarda suas anotações, respostas, revisões e rascunhos na sua conta, " +
  "em qualquer aparelho em que você entrar.";

export function Guest({ path, registration }: Props) {
  const next = encodeURIComponent(path);
  const title = pages[path]?.title ?? "Meu caderno";
  const trail = path === "/caderno" ? [] : [{ label: "Meu caderno", href: "/caderno" }];

  return (
    <>
      <Crumb trail={[...trail, { label: title }]} />
      <PageHeader
        area="notebook"
        title="Entre para usar seu caderno"
        description={invitation}
        actions={
          <>
            <ButtonLink primary href={`/?acesso=entrar&next=${next}`}>
              <Icon name="login" size={16} />
              Entrar
            </ButtonLink>
            {registration && (
              <ButtonLink href={`/?acesso=cadastro&next=${next}`}>
                Criar conta
              </ButtonLink>
            )}
          </>
        }
      />
    </>
  );
}
