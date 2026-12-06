import { ButtonLink, Icon, Illustration } from "~/ui/elements";

export function Connection() {
  return (
    <section className="nb-empty" aria-labelledby="connection-title">
      <div className="nb-illustration">
        <Illustration src="/art/sections/home-learn.webp" />
      </div>
      <div>
        <h2 id="connection-title">Continue estudando online</h2>
        <p>
          A leitura sem rede está disponível apenas no acesso público sem conta.
          Enquanto estiver conectado, você pode abrir suas aulas e consultar o caderno.
        </p>
        <div className="actions">
          <ButtonLink primary href="/aulas">
            <Icon name="lesson" size={18} /> Abrir biblioteca de aulas
          </ButtonLink>
          <ButtonLink href="/caderno">Voltar ao caderno</ButtonLink>
        </div>
      </div>
    </section>
  );
}
