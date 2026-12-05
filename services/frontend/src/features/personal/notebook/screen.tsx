import { useState } from "react";

import { useNotebook } from "@/application/data/notebook";
import { Button, Icon, OperationNotice, Page, Section } from "@/ui";

import { NewNote } from "../notes";
import { Records } from "../records";

export default function Notebook() {
  const entries = useNotebook();
  const visible = entries.filter((entry) => entry.collection !== "setting");
  const [message, setMessage] = useState("");

  return (
    <Page
      title="Meu caderno"
      description="Reúna suas anotações, respostas, rascunhos e leituras concluídas."
    >
      <nav className="notebookTools" aria-label="Ferramentas do caderno">
        <Button to="/caderno/revisao" variant="light">
          <Icon name="history" size={17} /> Revisão espaçada
        </Button>
        <Button to="/caderno/erros" variant="light">
          Caderno de erros
        </Button>
        <Button to="/caderno/sem-rede" variant="light">
          <Icon name="download" size={17} /> Estudar sem rede
        </Button>
      </nav>
      <Section
        title="Seus registros"
        action={
          <Button to="/sincronizar" variant="light">
            <Icon name="sync" />
            Sincronizar aparelhos
          </Button>
        }
      >
        <Records entries={visible} notify={setMessage} />
        <NewNote />
      </Section>
      <OperationNotice message={message} />
    </Page>
  );
}
