import { Button, Section } from "../../../ui/styles";
import { type Collection, type Item, label } from "../catalog";
import { transcription } from "../editor";

export type Response = {
  items: Item[];
  total: number;
  page: number;
  pageCount: number;
};

export function Rows({
  records,
  section,
  page,
  move,
}: {
  records: Response;
  section: Collection;
  page: number;
  move: (page: number) => void;
}) {
  return (
    <Section title={`${records.total} registros`}>
      {records.items.length === 0 && <p>Nenhum registro disponível nesta coleção.</p>}
      <ul className="atlas-admin-records">
        {records.items.map((item) => (
          <li key={item.id} className="panel">
            <h3>{label(item)}</h3>
            <p>
              {[item.shortName, item.year, item.slug ?? item.sourceKey]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {section === "questoes" && (
              <p>
                Transcrição:{" "}
                {transcription(item as Record<string, unknown>) === "verified"
                  ? "Verificada"
                  : "Pendente de conferência"}
              </p>
            )}
            {section !== "instituicoes" && (
              <Button
                variant="secondary"
                href={`/admin/${section}/${encodeURIComponent(item.id)}`}
              >
                Editar registro
              </Button>
            )}
            {section === "questoes" && (
              <Button
                variant="secondary"
                href={`/admin/questoes/${encodeURIComponent(item.id)}/pistas`}
              >
                Editar pistas
              </Button>
            )}
          </li>
        ))}
      </ul>
      {records.pageCount > 1 && (
        <div className="actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => move(page - 1)}
            disabled={page <= 1}
          >
            Página anterior
          </Button>
          <span>
            Página {records.page} de {records.pageCount}
          </span>
          <Button
            type="button"
            variant="secondary"
            onClick={() => move(page + 1)}
            disabled={page >= records.pageCount}
          >
            Próxima página
          </Button>
        </div>
      )}
    </Section>
  );
}
