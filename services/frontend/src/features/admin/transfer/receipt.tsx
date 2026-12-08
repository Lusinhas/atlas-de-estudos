import type { Volume } from "~/features/admin/package";
import { labelled } from "~/ui/common";
import { Icon } from "~/ui/elements";

export interface Receipt {
  imported: Record<string, number>;
  createdAreas: string[];
}

const names: Record<string, string> = {
  institutions: "Instituições",
  assets: "Arquivos",
  areas: "Categorias",
  subjects: "Assuntos",
  courses: "Disciplinas",
  course_study_orders: "Ordens de estudo",
  modules: "Etapas",
  exams: "Provas",
  questions: "Questões",
  lessons: "Aulas",
  course_lessons: "Aulas nos cursos",
  lesson_studies: "Estudos das aulas",
  essays: "Propostas de redação",
  essay_models: "Modelos de redação",
  essay_repertoires: "Repertórios",
  training_tracks: "Treinos",
  training_stages: "Etapas de treino",
  training_items: "Atividades de treino",
};

export const emptyReceipt: Receipt = { imported: {}, createdAreas: [] };

export function merge(receipt: Receipt, volume: Volume): Receipt {
  const imported = { ...receipt.imported };

  for (const [key, count] of Object.entries(volume.imported ?? {})) {
    imported[key] = (imported[key] ?? 0) + (Number(count) || 0);
  }

  const areas = new Set([...receipt.createdAreas, ...(volume.createdAreas ?? [])]);

  return { imported, createdAreas: [...areas] };
}

export function Summary({ receipt }: { receipt: Receipt }) {
  const counts = Object.entries(receipt.imported).filter(([, count]) => count > 0);

  return (
    <section className="editor-receipt arrive" aria-labelledby="editor-receipt">
      <h3 id="editor-receipt">
        <Icon name="success" size={16} />
        Pacote importado
      </h3>
      {counts.length ? (
        <dl className="facts">
          {counts.map(([key, count]) => (
            <div key={key}>
              <dt>{labelled(names[key] ?? key)}</dt>
              <dd>{count}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>O pacote não trouxe registros novos.</p>
      )}
      {receipt.createdAreas.length > 0 && <Areas slugs={receipt.createdAreas} />}
    </section>
  );
}

function Areas({ slugs }: { slugs: string[] }) {
  return (
    <div className="notice warning editor-areas">
      <Icon name="alert" size={16} />
      <div>
        <p>
          A importação criou categorias com o identificador como nome provisório. Dê um
          nome a cada uma.
        </p>
        <ul>
          {slugs.map((slug) => (
            <li key={slug}>
              <a href={`/admin/categorias/${encodeURIComponent(slug)}`}>
                Dar nome à categoria {slug}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
