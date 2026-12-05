import { useState } from "react";
import { Button, Page, Section } from "../../../ui/styles";
import { fault } from "../client";
import { useOffice } from "../entry";
import { collections } from "./sections";

export function Overview() {
  const { username, logout } = useOffice();
  const [problem, setProblem] = useState("");
  const [working, setWorking] = useState(false);

  async function leave() {
    setWorking(true);
    setProblem("");
    try {
      await logout();
    } catch (error) {
      setProblem(fault(error));
      setWorking(false);
    }
  }

  return (
    <Page
      title="Área editorial"
      description="Acompanhe as coleções e cuide do acervo do Atlas."
    >
      <Section title="Coleções editoriais">
        <div className="atlas-admin-grid">
          {Object.entries(collections).map(([slug, item]) => (
            <article className="panel" key={slug}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <Button href={`/admin/${slug}`} variant="secondary">
                Abrir {item.title.toLowerCase()}
              </Button>
            </article>
          ))}
        </div>
      </Section>
      <Section title="Ferramentas do acervo">
        <div className="actions">
          <Button href="/admin/arquivos" variant="secondary">
            Arquivos
          </Button>
          <Button href="/admin/transferir" variant="secondary">
            Importação e exportação
          </Button>
        </div>
      </Section>
      <details className="panel">
        <summary>Conta editorial</summary>
        <p>Usuário conectado: {username}</p>
        {problem && <p role="alert">{problem}</p>}
        <Button
          type="button"
          variant="secondary"
          onClick={() => void leave()}
          disabled={working}
        >
          {working ? "Saindo…" : "Sair da administração"}
        </Button>
      </details>
    </Page>
  );
}
