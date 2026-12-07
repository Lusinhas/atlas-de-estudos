import { AtlasIcon, ButtonLink, Illustration } from "~/ui/elements";

export function Connection() {
  return (
    <section className="panel empty nb-empty" aria-labelledby="connection-title">
      <Illustration src="/art/sections/home-learn.webp" as="div" className="nb-art" />
      <h2 id="connection-title">Continue estudando online</h2>
      <p>
        A leitura sem rede está disponível apenas no acesso público sem conta. Enquanto
        estiver conectado, você pode abrir suas aulas e consultar o caderno.
      </p>
      <div className="actions">
        <ButtonLink primary href="/aulas">
          <AtlasIcon name="lesson" size={16} />
          Abrir biblioteca de aulas
        </ButtonLink>
        <ButtonLink href="/caderno">
          <AtlasIcon name="notebook" size={16} />
          Voltar ao caderno
        </ButtonLink>
      </div>
    </section>
  );
}
