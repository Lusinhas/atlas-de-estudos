import { useEffect, useState } from "react";
import { Frame } from "~/features/notebook/layout";
import { ButtonLink, Icon, Toast } from "~/ui/elements";

const moved = "sincronizacao";

export function Connection() {
  return (
    <Frame path="/caderno/sem-rede">
      <section className="nb-box nb-empty" aria-labelledby="connection-title">
        <span className="nb-empty-mark" aria-hidden="true">
          <Icon name="download" size={24} />
        </span>
        <h2 id="connection-title">Continue estudando online</h2>
        <p>
          A leitura sem rede está disponível apenas no acesso público sem conta.
          Enquanto estiver conectado, você pode abrir suas aulas e consultar o caderno.
        </p>
        <div className="actions">
          <ButtonLink primary href="/aulas">
            <Icon name="lesson" size={16} />
            Abrir biblioteca de aulas
          </ButtonLink>
          <ButtonLink href="/caderno">
            <Icon name="notebook" size={16} />
            Voltar ao caderno
          </ButtonLink>
        </div>
      </section>
    </Frame>
  );
}

export function Moved() {
  useEffect(() => {
    location.replace(`/caderno?aviso=${moved}`);
  }, []);

  return (
    <section className="nb-moved" aria-labelledby="nb-moved-title">
      <h1 id="nb-moved-title">A sincronização agora acontece pela sua conta</h1>
      <p>
        Entre na sua conta em cada aparelho para ver o mesmo caderno. Não é mais preciso
        usar uma frase de sincronização.
      </p>
      <ButtonLink primary href="/caderno">
        <Icon name="notebook" size={16} />
        Abrir meu caderno
      </ButtonLink>
    </section>
  );
}

export function Arrival() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const url = new URL(location.href);

    if (url.searchParams.get("aviso") === moved) {
      url.searchParams.delete("aviso");
      history.replaceState(history.state, "", url);
      setMessage("A sincronização agora acontece pela sua conta.");
    }
  }, []);

  return <Toast message={message} tone="info" dismiss={() => setMessage("")} />;
}
