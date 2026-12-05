import { localHref, useNotebook } from "@/application/data/notebook";
import { Button, Page, Panel, Section } from "@/ui";
import { ErrorCause } from "./field";
import { causes, mistake } from "./records";
import { Related } from "./related";

export function Mistakes() {
  const records = useNotebook().flatMap((entry) => {
    const value = entry.recordId.startsWith("question-error:") && mistake(entry.value);

    return value ? [value] : [];
  });

  return (
    <Page title="Caderno de erros" back={["/caderno", "Meu caderno"]}>
      {records.length === 0 ? (
        <Panel>
          Ao errar uma questão, escolha um motivo no resultado para registrar aqui.
        </Panel>
      ) : (
        <>
          <Section title="Causas dos erros">
            <dl className="paper">
              {Object.entries(causes).map(([reason, label]) => (
                <div key={reason}>
                  <dt>{label}</dt>
                  <dd>{records.filter((record) => record.reason === reason).length}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title="Questões classificadas">
            {records.map((record) => (
              <Panel key={record.id}>
                <h3>{record.title}</h3>
                {record.subject && <p>{record.subject}</p>}
                <Button to={localHref(record.href)} variant="light">
                  Abrir questão
                </Button>
                <ErrorCause {...record} />
                {record.subjectId && (
                  <Related id={record.id} subject={record.subjectId} />
                )}
              </Panel>
            ))}
          </Section>
        </>
      )}
    </Page>
  );
}
